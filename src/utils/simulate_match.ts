import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:3000/api/webhooks/match-end';

async function simulateMatch() {
  console.log('🚀 Starting Match Simulation Test...');

  try {
    // 1. Setup Test Data
    const player1 = await prisma.user.upsert({
      where: { discordId: '123' },
      update: { steamId: '76561198000000001', elo: 1200, kills: 0, deaths: 0 },
      create: { discordId: '123', steamId: '76561198000000001' },
    });

    const player2 = await prisma.user.upsert({
      where: { discordId: '456' },
      update: { steamId: '76561198000000002', elo: 1200, kills: 0, deaths: 0 },
      create: { discordId: '456', steamId: '76561198000000002' },
    });

    const team1 = await prisma.team.upsert({
      where: { name: 'Test Team A' },
      update: { wins: 0, losses: 0, elo: 1200 },
      create: { name: 'Test Team A', ownerId: '123' },
    });

    const team2 = await prisma.team.upsert({
      where: { name: 'Test Team B' },
      update: { wins: 0, losses: 0, elo: 1200 },
      create: { name: 'Test Team B', ownerId: '456' },
    });

    console.log('✅ Test users and teams prepared.');

    // 2. Mock MatchZy Payload (Map Result)
    const mapResultPayload = {
      event: 'map_result',
      map_name: 'de_inferno',
      team1: {
        id: team1.id,
        name: team1.name,
        score: 13,
        players: [
          {
            steamid: '76561198000000001',
            name: 'Player 1',
            stats: { kills: 20, deaths: 10, assists: 5, damage: 2000 }
          }
        ]
      },
      team2: {
        id: team2.id,
        name: team2.name,
        score: 5,
        players: [
          {
            steamid: '76561198000000002',
            name: 'Player 2',
            stats: { kills: 10, deaths: 20, assists: 2, damage: 1200 }
          }
        ]
      },
      winner: { team: 'team1' }
    };

    console.log('📡 Sending Map Result Webhook...');
    await axios.post(API_URL, mapResultPayload);

    // 3. Mock Series End Payload
    const seriesEndPayload = {
      event: 'series_end',
      team1: { id: team1.id, series_score: 1 },
      team2: { id: team2.id, series_score: 0 },
      winner: { team: 'team1' }
    };

    console.log('📡 Sending Series End Webhook...');
    await axios.post(API_URL, seriesEndPayload);

    // 4. Verify Results
    console.log('\n📊 Verification:');
    
    const updatedP1 = await prisma.user.findUnique({ where: { discordId: '123' } });
    const updatedP2 = await prisma.user.findUnique({ where: { discordId: '456' } });
    const updatedT1 = await prisma.team.findUnique({ where: { id: team1.id } });
    const updatedT2 = await prisma.team.findUnique({ where: { id: team2.id } });

    console.log(`Player 1 Elo: ${updatedP1?.elo} (Expected > 1200)`);
    console.log(`Player 2 Elo: ${updatedP2?.elo} (Expected < 1200)`);
    console.log(`Team A Record: ${updatedT1?.wins}W - ${updatedT1?.losses}L`);
    console.log(`Team B Record: ${updatedT2?.wins}W - ${updatedT2?.losses}L`);

    if (updatedP1!.elo > 1200 && updatedT1!.wins === 1) {
      console.log('\n🎉 TEST PASSED SUCCESSFULLY!');
    } else {
      console.error('\n❌ TEST FAILED: Stats not updated correctly.');
    }

  } catch (error: any) {
    console.error('❌ Simulation Error:', error.response?.data || error.message);
  } finally {
    await prisma.$disconnect();
  }
}

simulateMatch();
