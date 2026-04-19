import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import { prisma } from '../index';

export default {
  data: new SlashCommandBuilder()
    .setName('link-steam')
    .setDescription('Link your SteamID to your Discord account for stat tracking')
    .addStringOption(option => 
      option.setName('steamid')
        .setDescription('Your SteamID64 (e.g., 76561198000000000)')
        .setRequired(true)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const steamId = interaction.options.getString('steamid', true);
    const discordId = interaction.user.id;

    // Basic SteamID64 validation
    if (!/^7656119[0-9]{10}$/.test(steamId)) {
      return interaction.reply({ 
        content: 'Invalid SteamID64 format. It should look like: `76561198000000000`', 
        ephemeral: true 
      });
    }

    try {
      await prisma.user.upsert({
        where: { discordId },
        update: { steamId },
        create: { discordId, steamId }
      });

      await interaction.reply({ 
        content: `✅ Your account has been linked to SteamID: \`${steamId}\`. MatchZy will now track your stats!`, 
        ephemeral: true 
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return interaction.reply({ 
          content: 'This SteamID is already linked to another Discord account.', 
          ephemeral: true 
        });
      }
      console.error('Link Steam Error:', error);
      await interaction.reply({ 
        content: 'An error occurred while linking your account.', 
        ephemeral: true 
      });
    }
  },
};
