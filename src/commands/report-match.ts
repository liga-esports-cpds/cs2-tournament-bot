import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import { prisma } from '../index';
import { LeagueEmbeds } from '../utils/embed.utils';

export default {
  data: new SlashCommandBuilder()
    .setName('report-match')
    .setDescription('Report a conflict or issue with a match')
    .addStringOption(option => 
      option.setName('matchid')
        .setDescription('The ID of the match (get it from /match-history)')
        .setRequired(true)
    )
    .addStringOption(option => 
      option.setName('reason')
        .setDescription('The reason for the report')
        .setRequired(true)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const matchId = interaction.options.getString('matchid', true);
    const reason = interaction.options.getString('reason', true);
    const discordId = interaction.user.id;

    try {
      const match = await prisma.match.findUnique({
        where: { id: matchId }
      });

      if (!match) {
        return interaction.reply({ content: 'Match not found.', ephemeral: true });
      }

      await prisma.report.create({
        data: {
          matchId,
          reporterId: discordId,
          reason,
        }
      });

      const embed = LeagueEmbeds.success(
        '🚨 Report Submitted',
        `Your report for match \`${matchId}\` has been submitted. An administrator will review it shortly.\n\n**Reason:** ${reason}`
      );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      console.error('Report Match Error:', error);
      await interaction.reply({ content: 'An error occurred while submitting the report.', ephemeral: true });
    }
  },
};
