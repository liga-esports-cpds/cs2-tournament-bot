import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import { prisma } from '../index';
import { LeagueEmbeds } from '../utils/embed.utils';

export default {
  data: new SlashCommandBuilder()
    .setName('roster')
    .setDescription('View a team roster')
    .addStringOption(option => 
      option.setName('name')
        .setDescription('Team name (leave empty to view your own)')
        .setRequired(false)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const teamNameInput = interaction.options.getString('name');
    const discordId = interaction.user.id;

    try {
      let team;

      if (teamNameInput) {
        team = await prisma.team.findUnique({
          where: { name: teamNameInput },
          include: { players: true }
        });
      } else {
        const user = await prisma.user.findUnique({
          where: { discordId },
          include: { team: { include: { players: true } } }
        });
        team = user?.team;
      }

      if (!team) {
        return interaction.reply({ content: 'Team not found.', ephemeral: true });
      }

      const embed = LeagueEmbeds.teamRoster(team);
      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Roster Error:', error);
      await interaction.reply({ content: 'An error occurred while fetching the roster.', ephemeral: true });
    }
  },
};
