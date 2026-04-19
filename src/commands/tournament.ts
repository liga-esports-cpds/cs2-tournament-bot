import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionsBitField, EmbedBuilder } from 'discord.js';
import { prisma } from '../index';
import { TournamentService } from '../services/tournament.service';
import { LeagueEmbeds } from '../utils/embed.utils';

export default {
  data: new SlashCommandBuilder()
    .setName('tournament')
    .setDescription('Manage league tournaments')
    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Create a new tournament')
        .addStringOption(opt => opt.setName('name').setDescription('Tournament name').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('start')
        .setDescription('Start a tournament and generate brackets')
        .addStringOption(opt => opt.setName('name').setDescription('Tournament name').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('view')
        .setDescription('View tournament bracket')
        .addStringOption(opt => opt.setName('name').setDescription('Tournament name').setRequired(true))
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: '❌ Only Administrators can manage tournaments.', ephemeral: true });
    }

    const subcommand = interaction.options.getSubcommand();
    const name = interaction.options.getString('name', true);

    try {
      if (subcommand === 'create') {
        const tournament = await prisma.tournament.create({
          data: { name }
        });
        return interaction.reply({ content: `✅ Tournament **${tournament.name}** created! Teams can now register.` });
      }

      if (subcommand === 'start') {
        const tournament = await prisma.tournament.findUnique({
          where: { name },
          include: { matches: true }
        });

        if (!tournament) return interaction.reply({ content: '❌ Tournament not found.', ephemeral: true });

        // For simplicity, we auto-register all existing teams for the first tournament
        const teams = await prisma.team.findMany();
        
        if (teams.length < 2) {
          return interaction.reply({ content: '❌ Not enough teams to start a tournament (min 2).', ephemeral: true });
        }

        await TournamentService.generateBracket(tournament.id, teams.map(t => t.id));
        
        return interaction.reply({ content: `🚀 Tournament **${name}** has started! Brackets generated.` });
      }

      if (subcommand === 'view') {
        const tournament = await prisma.tournament.findUnique({
          where: { name },
          include: { 
            matches: { 
              include: { teams: true },
              orderBy: [{ bracketRound: 'asc' }, { bracketPos: 'asc' }]
            } 
          }
        });

        if (!tournament) return interaction.reply({ content: '❌ Tournament not found.', ephemeral: true });

        const embed = LeagueEmbeds.base(`🏆 Bracket: ${tournament.name}`)
          .setColor('#F1C40F');

        const rounds: Record<number, string[]> = {};
        
        tournament.matches.forEach(m => {
          const round = m.bracketRound || 0;
          if (!rounds[round]) rounds[round] = [];
          
          const teamA = m.teams[0]?.name || 'TBD';
          const teamB = m.teams[1]?.name || 'TBD';
          rounds[round].push(`Match ${m.bracketPos}: **${teamA}** vs **${teamB}**`);
        });

        Object.keys(rounds).forEach(r => {
          embed.addFields({ name: `Round ${r}`, value: rounds[parseInt(r)].join('\n'), inline: false });
        });

        return interaction.reply({ embeds: [embed] });
      }
    } catch (error) {
      console.error('Tournament Error:', error);
      return interaction.reply({ content: '❌ An error occurred while managing the tournament.', ephemeral: true });
    }
  },
};
