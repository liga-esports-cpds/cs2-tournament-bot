import { 
  SlashCommandBuilder, 
  ChatInputCommandInteraction, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ComponentType,
  GuildMember,
  PermissionsBitField
} from 'discord.js';
import { prisma } from '../index';
import { RoleService } from '../services/role.service';

export default {
  data: new SlashCommandBuilder()
    .setName('invite-player')
    .setDescription('Invite a player to your team')
    .addUserOption(option => 
      option.setName('target')
        .setDescription('The player you want to invite')
        .setRequired(true)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const targetUser = interaction.options.getUser('target', true);
    const inviterId = interaction.user.id;
    const member = interaction.member as GuildMember;

    if (!interaction.guild) return;

    // RULE: Only users with "team-owner" role or Administrator can invite
    const hasRole = member.roles.cache.some(role => role.name.toLowerCase() === 'team-owner');
    const isAdmin = member.permissions.has(PermissionsBitField.Flags.Administrator);

    if (!hasRole && !isAdmin) {
      return interaction.reply({ 
        content: '❌ You must have the **team-owner** role to invite players.', 
        ephemeral: true 
      });
    }

    if (targetUser.bot) {
      return interaction.reply({ content: 'You cannot invite bots.', ephemeral: true });
    }

    try {
      // 1. Check if inviter is an owner of a team
      const team = await prisma.team.findFirst({
        where: { ownerId: inviterId }
      });

      if (!team) {
        return interaction.reply({ 
          content: 'You must be a team owner in the database to invite players.', 
          ephemeral: true 
        });
      }

      // 2. Check if target is already in a team
      const targetDbUser = await prisma.user.findUnique({
        where: { discordId: targetUser.id }
      });

      if (targetDbUser?.teamId) {
        return interaction.reply({ 
          content: 'This player is already in a team.', 
          ephemeral: true 
        });
      }

      // 3. Create Invite UI
      const embed = new EmbedBuilder()
        .setTitle('📩 Team Invitation')
        .setDescription(`<@${inviterId}> has invited you to join **${team.name}**!`)
        .setColor('#5865F2')
        .setTimestamp();

      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId('accept_invite')
          .setLabel('Accept')
          .setButtonStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('decline_invite')
          .setLabel('Decline')
          .setButtonStyle(ButtonStyle.Danger)
      );

      const response = await interaction.reply({
        content: `<@${targetUser.id}>`,
        embeds: [embed],
        components: [row],
      });

      // 4. Collector for the buttons
      const collector = response.createMessageComponentCollector({
        componentType: ComponentType.Button,
        time: 60000,
      });

      collector.on('collect', async (i) => {
        if (i.user.id !== targetUser.id) {
          return i.reply({ content: 'This invitation is not for you.', ephemeral: true });
        }

        if (i.customId === 'accept_invite') {
          // Add player to team
          await prisma.user.upsert({
            where: { discordId: targetUser.id },
            update: { teamId: team.id },
            create: { discordId: targetUser.id, teamId: team.id }
          });

          // Assign Role
          await RoleService.assignTeamRole(interaction.guild!, targetUser.id, team.name);

          await i.update({
            content: `✅ <@${targetUser.id}> has joined **${team.name}**!`,
            embeds: [],
            components: [],
          });
        } else {
          await i.update({
            content: `❌ Invitation to join **${team.name}** was declined.`,
            embeds: [],
            components: [],
          });
        }
        collector.stop();
      });

      collector.on('end', (collected, reason) => {
        if (reason === 'time') {
          interaction.editReply({
            content: '⏰ Invitation expired.',
            components: [],
          });
        }
      });

    } catch (error) {
      console.error('Invite Error:', error);
      await interaction.reply({ content: 'An error occurred during the invitation.', ephemeral: true });
    }
  },
};
