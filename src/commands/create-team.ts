import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, GuildMember, PermissionsBitField } from 'discord.js';
import { prisma } from '../index';
import { RoleService } from '../services/role.service';

export default {
  data: new SlashCommandBuilder()
    .setName('create-team')
    .setDescription('Create a new CS2 league team')
    .addStringOption(option => 
      option.setName('name')
        .setDescription('The name of your team')
        .setRequired(true)
        .setMinLength(3)
        .setMaxLength(32)
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const teamName = interaction.options.getString('name', true);
    const discordId = interaction.user.id;
    const member = interaction.member as GuildMember;

    if (!interaction.guild) return;

    // RULE: Only users with "team-owner" role or Administrator can create teams
    const hasRole = member.roles.cache.some(role => role.name.toLowerCase() === 'team-owner');
    const isAdmin = member.permissions.has(PermissionsBitField.Flags.Administrator);

    if (!hasRole && !isAdmin) {
      return interaction.reply({ 
        content: '❌ You must have the **team-owner** role to create a team.', 
        ephemeral: true 
      });
    }

    try {
      // 1. Ensure user is registered in our DB
      let user = await prisma.user.upsert({
        where: { discordId },
        update: {},
        create: { discordId }
      });

      // 2. Check if user already has a team
      if (user.teamId) {
        return interaction.reply({ 
          content: 'You are already in a team. Leave your current team before creating a new one.', 
          ephemeral: true 
        });
      }

      // 3. Check if team name is taken
      const existingTeam = await prisma.team.findUnique({
        where: { name: teamName }
      });

      if (existingTeam) {
        return interaction.reply({ 
          content: `The team name **${teamName}** is already taken.`, 
          ephemeral: true 
        });
      }

      // 4. Create the team
      const team = await prisma.team.create({
        data: {
          name: teamName,
          ownerId: discordId,
          players: {
            connect: { discordId }
          }
        }
      });

      // 5. Assign Role
      await RoleService.assignTeamRole(interaction.guild, discordId, team.name);

      const embed = new EmbedBuilder()
        .setTitle('🏆 Team Created Successfully!')
        .setDescription(`Your team **${team.name}** has been registered.`)
        .setColor('#00ff00')
        .addFields(
          { name: 'Owner', value: `<@${discordId}>`, inline: true },
          { name: 'Initial Elo', value: '1200', inline: true }
        )
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Create Team Error:', error);
      await interaction.reply({ 
        content: 'An error occurred while creating your team.', 
        ephemeral: true 
      });
    }
  },
};
