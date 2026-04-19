import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionsBitField } from 'discord.js';
import { StadiumSetup } from '../utils/stadiumSetup';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-stadium')
    .setDescription('Automatically create all stadium roles and channels'),
  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;

    // RULE: Only Administrators can run stadium setup
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ 
        content: '❌ Only Administrators can perform the stadium setup.', 
        ephemeral: true 
      });
    }

    // Use deferReply to give us more time (up to 15 mins) for the process
    await interaction.deferReply({ ephemeral: true });

    try {
      await StadiumSetup.sync(interaction.guild);
      await interaction.editReply({ content: '🏟️ **The Stadium is Ready!** Roles and channels have been synchronized.' });
    } catch (error) {
      console.error('Setup Stadium Error:', error);
      await interaction.editReply({ content: '❌ An error occurred during stadium setup.' });
    }
  },
};
