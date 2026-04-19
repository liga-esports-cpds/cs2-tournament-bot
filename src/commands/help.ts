import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { LeagueEmbeds } from '../utils/embed.utils';

export default {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available league commands'),
  async execute(interaction: ChatInputCommandInteraction) {
    const embed = LeagueEmbeds.base('📚 CPDS League Command Guide')
      .addFields(
        { 
          name: '👤 Identity & Stats', 
          value: '`/link-steam` - Sync your SteamID64 (Required)\n`/profile` - View your league stats & Elo\n`/leaderboard` - View top players and teams',
          inline: false 
        },
        { 
          name: '🛡️ Team Management', 
          value: '`/create-team` - Register a new league team\n`/invite-player` - Add a player to your roster\n`/roster` - View team members and team Elo',
          inline: false 
        },
        { 
          name: '⚔️ Competition', 
          value: '`/start-match` - Challenge another team owner to a Bo1 match',
          inline: false 
        },
        {
          name: 'ℹ️ About',
          value: 'This system is managed by the University Research Center. Matches are automated via MatchZy and stats are updated instantly upon map completion.',
          inline: false
        }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
