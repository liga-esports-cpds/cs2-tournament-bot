import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

dotenv.config();
const prisma = new PrismaClient();

async function seedServers() {
  console.log('🌱 Seeding CS2 Servers...');

  const rconPassword = process.env.RCON_PASSWORD;
  
  if (!rconPassword) {
    console.error('❌ RCON_PASSWORD is not set in .env');
    return;
  }

  // Determine host IP - in a real deployment this would be the public IP
  const hostIp = '127.0.0.1'; // Assuming local Docker deployment for now

  try {
    await prisma.server.upsert({
      where: { name: 'Server 1' },
      update: { ip: hostIp, port: 27015, rconPassword },
      create: { name: 'Server 1', ip: hostIp, port: 27015, rconPassword }
    });

    await prisma.server.upsert({
      where: { name: 'Server 2' },
      update: { ip: hostIp, port: 27025, rconPassword },
      create: { name: 'Server 2', ip: hostIp, port: 27025, rconPassword }
    });

    console.log('✅ 2 Servers seeded successfully.');
  } catch (error) {
    console.error('❌ Failed to seed servers:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedServers();
