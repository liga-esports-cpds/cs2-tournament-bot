import { Client, Events } from 'discord.js';

export default {
  name: Events.ClientReady,
  once: true,
  execute(client: Client) {
    console.log(`Ready! Logged in as ${client.user?.tag}`);
    console.log(`Connected to Guilds: ${client.guilds.cache.map(g => `${g.name} (${g.id})`).join(', ')}`);
  },
};
