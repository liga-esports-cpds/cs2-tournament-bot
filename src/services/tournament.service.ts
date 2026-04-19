import { prisma } from '../index';

export class TournamentService {
  /**
   * Generates a Single Elimination bracket for a tournament.
   */
  static async generateBracket(tournamentId: string, teamIds: string[]) {
    // 1. Shuffle teams for random seeding
    const shuffledTeams = teamIds.sort(() => Math.random() - 0.5);
    
    // 2. We only support powers of 2 for now (e.g., 4, 8, 16)
    // In a production app, we'd handle "byes" for other numbers.
    const numTeams = shuffledTeams.length;
    const rounds = Math.ceil(Math.log2(numTeams));

    console.log(`Generating bracket for ${numTeams} teams over ${rounds} rounds.`);

    // 3. Create First Round Matches
    for (let i = 0; i < numTeams; i += 2) {
      if (i + 1 < numTeams) {
        await prisma.match.create({
          data: {
            map: 'de_mirage', // Default map for tournament start
            status: 'PENDING',
            tournamentId,
            bracketRound: 1,
            bracketPos: Math.floor(i / 2) + 1,
            teams: {
              connect: [{ id: shuffledTeams[i] }, { id: shuffledTeams[i+1] }]
            },
            team1Id: shuffledTeams[i],
            team2Id: shuffledTeams[i+1]
          }
        });
      }
    }

    await prisma.tournament.update({
      where: { id: tournamentId },
      data: { status: 'ONGOING' }
    });
  }

  /**
   * Advances a team to the next round of the bracket.
   */
  static async advanceTeam(matchId: string, winnerId: string) {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: { tournament: true }
    });

    if (!match || !match.tournamentId || !match.bracketRound || !match.bracketPos) return;

    const nextRound = match.bracketRound + 1;
    const nextPos = Math.ceil(match.bracketPos / 2);

    // Find if the next match already exists (awaiting the second winner)
    let nextMatch = await prisma.match.findFirst({
      where: {
        tournamentId: match.tournamentId,
        bracketRound: nextRound,
        bracketPos: nextPos
      }
    });

    if (nextMatch) {
      // Add this winner as Team 2
      await prisma.match.update({
        where: { id: nextMatch.id },
        data: {
          teams: { connect: { id: winnerId } },
          team2Id: winnerId
        }
      });
    } else {
      // Create new match for next round with this winner as Team 1
      await prisma.match.create({
        data: {
          map: 'de_mirage',
          status: 'PENDING',
          tournamentId: match.tournamentId,
          bracketRound: nextRound,
          bracketPos: nextPos,
          teams: { connect: { id: winnerId } },
          team1Id: winnerId
        }
      });
    }
  }
}
