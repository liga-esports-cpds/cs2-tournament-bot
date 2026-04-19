import 'dotenv/config';
import { Client, GatewayIntentBits, Collection } from 'discord.js';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { registerCommands } from './utils/registerCommands';
import { loadEvents } from './utils/loadEvents';
import webhookRoutes from './api/webhooks';

// Initialize Prisma
export const prisma = new PrismaClient();

// Initialize Discord Client
export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
}) as Client & { commands: Collection<string, any> };

client.commands = new Collection();

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/webhooks', webhookRoutes);

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('Connected to Database');

    await loadEvents(client);
    await registerCommands(client);

    await client.login(process.env.DISCORD_TOKEN);
    
    console.log(`Logged in guilds: ${client.guilds.cache.map(g => `${g.name} (${g.id})`).join(', ')}`);
    
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    process.exit(1);
  }
}

bootstrap();
