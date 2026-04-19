import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { EloService } from '../services/elo.service';
import { TournamentService } from '../services/tournament.service';
import { z } from 'zod';

const router = Router();

const playerStatsSchema = z.object({
  steamid: z.string(),
  name: z.string(),
  stats: z.object({
    kills: z.number(),
    deaths: z.number(),
    assists: z.number(),
    damage: z.number(),
    mvp: z.number().optional(),
  }),
});

const mapResultSchema = z.object({
  event: z.literal('map_result'),
  team1: z.object({
    id: z.string(),
    name: z.string(),
    score: z.number(),
    players: z.array(playerStatsSchema),
  }),
  team2: z.object({
    id: z.string(),
    name: z.string(),
    score: z.number(),
    players: z.array(playerStatsSchema),
  }),
  winner: z.object({
    team: z.enum(['team1', 'team2']),
  }),
  map_name: z.string().optional(),
  rounds_played: z.number().optional(),
});

const seriesEndSchema = z.object({
  event: z.literal('series_end'),
  team1: z.object({ id: z.string(), series_score: z.number() }),
  team2: z.object({ id: z.string(), series_score: z.number() }),
  winner: z.object({ team: z.enum(['team1', 'team2']) }),
});

// GET endpoint for CS2 server to load match configuration
router.get('/config/:matchId', async (req: Request, res: Response) => {
  const { matchId } = req.params;

  try {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        teams: {
          include: { players: true }
        }
      }
    });

    if (!match || match.teams.length < 2) {
      return res.status(404).json({ error: 'Match or teams not found' });
    }

    const team1 = match.teams[0];
    const team2 = match.teams[1];

    // Format for MatchZy JSON
    const config = {
      matchid: match.id,
      team1: {
        name: team1.name,
        players: team1.players.reduce((acc: any, p) => {
          if (p.steamId) acc[p.steamId] = p.discordId;
          return acc;
        }, {})
      },
      team2: {
        name: team2.name,
        players: team2.players.reduce((acc: any, p) => {
          if (p.steamId) acc[p.steamId] = p.discordId;
          return acc;
        }, {})
      },
      num_maps: 1,
      maplist: [match.map],
      clinch_series: true,
      players_per_team: 5
    };

    return res.status(200).json(config);
  } catch (error) {
    console.error('Config Fetch Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post('/match-end', async (req: Request, res: Response) => {
  const payload = req.body;
  
  try {
    // HANDLE MAP RESULT (Individual Stats)
    if (payload.event === 'map_result') {
      const data = mapResultSchema.parse(payload);
      
      const allPlayersPayload = [...data.team1.players, ...data.team2.players];
      const highestMvp = Math.max(...allPlayersPayload.map(p => p.stats.mvp || 0));
      const matchMvpSteamId = allPlayersPayload.find(p => (p.stats.mvp || 0) === highestMvp)?.steamid;

      const match = await prisma.match.findUnique({
        where: { id: payload.matchid }
      });

      if (match) {
        await prisma.match.update({
          where: { id: match.id },
          data: {
            status: 'COMPLETED',
            map: data.map_name || match.map,
            scoreA: data.team1.score,
            scoreB: data.team2.score,
            winnerId: data.winner.team === 'team1' ? data.team1.id : data.team2.id,
          }
        });

        // Free the server
        if (match.serverId) {
          await prisma.server.update({
            where: { id: match.serverId },
            data: { status: 'AVAILABLE' }
          });
        }
      }

      for (const player of allPlayersPayload) {
        const user = await prisma.user.findUnique({ where: { steamId: player.steamid } });
        if (user) {
          const isWinner = (data.winner.team === 'team1' && data.team1.players.some(p => p.steamid === player.steamid)) ||
                           (data.winner.team === 'team2' && data.team2.players.some(p => p.steamid === player.steamid));

          await EloService.updatePlayerPerformance(user.discordId, {
            kills: player.stats.kills,
            deaths: player.stats.deaths,
            damage: player.stats.damage,
            roundsPlayed: data.rounds_played || (data.team1.score + data.team2.score),
            isWinner,
            isMvp: player.steamid === matchMvpSteamId
          });
        }
      }
      console.log(`Map Result processed: Match ${match.id}`);
    }

    // HANDLE SERIES END (Team Standings)
    if (payload.event === 'series_end') {
      const data = seriesEndSchema.parse(payload);
      
      const winnerId = data.winner.team === 'team1' ? data.team1.id : data.team2.id;
      const loserId = data.winner.team === 'team1' ? data.team2.id : data.team1.id;

      // Update Winner
      await prisma.team.update({
        where: { id: winnerId },
        data: { 
          wins: { increment: 1 },
          elo: { increment: 25 }
        }
      });

      // Update Loser
      await prisma.team.update({
        where: { id: loserId },
        data: { 
          losses: { increment: 1 },
          elo: { decrement: 15 }
        }
      });

      // Tournament Logic: Advance winner if it's a tournament match
      if (payload.matchid) {
        await TournamentService.advanceTeam(payload.matchid, winnerId);
      }

      console.log(`Series End processed: Winner ${winnerId}, Loser ${loserId}`);
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Webhook Error:', error);
    return res.status(200).json({ success: false });
  }
});

export default router;
