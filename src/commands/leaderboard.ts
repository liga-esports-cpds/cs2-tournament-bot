import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { prisma } from '../index';

export default {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Show top players and teams')
    .addStringOption(option => 
      option.setName('type')
        .setDescription('Type of leaderboard')
        .setRequired(true)
        .addChoices(
          { name: 'Players', value: 'players' },
          { name: 'Teams', value: 'teams' }
        )
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const type = interaction.options.getString('type', true);

    try {
      const embed = new EmbedBuilder()
        .setColor('#F1C40F')
        .setTimestamp();

      if (type === 'players') {
        const topPlayers = await prisma.user.findMany({
          take: 10,
          orderBy: { elo: 'desc' },
          include: { team: true }
        });

        const list = topPlayers.map((p, i) => 
          `**${i + 1}.** <@${p.discordId}> - Elo: **${p.elo}** (${p.team?.name || 'No Team'})`
        ).join('\n') || 'No ranked players yet.';

        embed.setTitle('🏆 Top 10 Players').setDescription(list);
      } else {
        const topTeams = await prisma.team.findMany({
          take: 10,
          orderBy: { elo: 'desc' }
        });

        const list = topTeams.map((t, i) => 
          `**${i + 1}.** **${t.name}** - Elo: **${t.elo}** (W/L: ${t.wins}/${t.losses})`
        ).join('\n') || 'No teams registered yet.';

        embed.setTitle('🛡️ Top 10 Teams').setDescription(list);
      }

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Leaderboard Error:', error);
      await interaction.reply({ content: 'An error occurred while fetching the leaderboard.', ephemeral: true });
    }
  },
};
