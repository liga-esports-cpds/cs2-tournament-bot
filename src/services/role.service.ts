import { Guild, MemberMention, Role } from 'discord.js';

export class RoleService {
  /**
   * Assigns a team role to a member. Creates the role if it doesn't exist.
   */
  static async assignTeamRole(guild: Guild, discordId: string, teamName: string) {
    try {
      const member = await guild.members.fetch(discordId);
      if (!member) return;

      // 1. Find or create the role
      let role = guild.roles.cache.find(r => r.name === `Team: ${teamName}`);
      
      if (!role) {
        role = await guild.roles.create({
          name: `Team: ${teamName}`,
          reason: `New league team created: ${teamName}`,
          color: '#3498DB'
        });
      }

      // 2. Add role to member
      await member.roles.add(role);
      console.log(`Assigned role ${role.name} to user ${discordId}`);
    } catch (error) {
      console.error(`Failed to assign team role:`, error);
    }
  }

  /**
   * Removes a team role from a member.
   */
  static async removeTeamRole(guild: Guild, discordId: string, teamName: string) {
    try {
      const member = await guild.members.fetch(discordId);
      if (!member) return;

      const role = guild.roles.cache.find(r => r.name === `Team: ${teamName}`);
      if (role) {
        await member.roles.remove(role);
      }
    } catch (error) {
      console.error(`Failed to remove team role:`, error);
    }
  }
}
