import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { prisma } from '../index';
import { LeagueEmbeds } from '../utils/embed.utils';

export default {
  data: new SlashCommandBuilder()
    .setName('match-history')
    .setDescription('View the most recent match results'),
  async execute(interaction: ChatInputCommandInteraction) {
    try {
      const matches = await prisma.match.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { teams: true }
      });

      if (matches.length === 0) {
        return interaction.reply({ content: 'No matches have been played yet.', ephemeral: true });
      }

      const embed = LeagueEmbeds.base('📜 Recent Match History')
        .setColor('#9B59B6');

      const matchInfo = matches.map(m => {
        const teamA = m.teams[0]?.name || 'Unknown';
        const teamB = m.teams[1]?.name || 'Unknown';
        const result = m.status === 'COMPLETED' 
          ? `**${m.scoreA}** - **${m.scoreB}**` 
          : '*Ongoing*';
        
        return `📅 ${m.createdAt.toLocaleDateString()} - **${m.map}**\n🏁 ${teamA} vs ${teamB}\n🏆 Result: ${result}\n---`;
      }).join('\n');

      embed.setDescription(matchInfo);

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Match History Error:', error);
      await interaction.reply({ content: 'An error occurred while fetching match history.', ephemeral: true });
    }
  },
};
