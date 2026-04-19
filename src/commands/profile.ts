import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import { prisma } from '../index';
import { LeagueEmbeds } from '../utils/embed.utils';

export default {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('View your player profile or another player\'s')
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to view')
        .setRequired(false)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;

    try {
      const user = await prisma.user.findUnique({
        where: { discordId: targetUser.id },
        include: { team: true }
      });

      if (!user) {
        return interaction.reply({ 
          content: `${targetUser.id === interaction.user.id ? 'You are' : 'That user is'} not registered in the league yet.`, 
          ephemeral: true 
        });
      }

      const embed = LeagueEmbeds.playerProfile(
        targetUser.username,
        targetUser.displayAvatarURL(),
        user,
        user.team?.name || null
      );

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Profile Error:', error);
      await interaction.reply({ content: 'An error occurred while fetching the profile.', ephemeral: true });
    }
  },
};
