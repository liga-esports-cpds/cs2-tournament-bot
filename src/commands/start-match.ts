import { 
  SlashCommandBuilder, 
  ChatInputCommandInteraction, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ComponentType 
} from 'discord.js';
import { prisma } from '../index';
import { RconService } from '../services/rcon.service';
import { LeagueEmbeds } from '../utils/embed.utils';

export default {
  data: new SlashCommandBuilder()
    .setName('start-match')
    .setDescription('Challenge another team to a match with check-in')
    .addStringOption(option => 
      option.setName('opponent')
        .setDescription('The name of the opponent team')
        .setRequired(true)
    )
    .addStringOption(option => 
      option.setName('map')
        .setDescription('The map to play')
        .setRequired(true)
        .addChoices(
          { name: 'Mirage', value: 'de_mirage' },
          { name: 'Inferno', value: 'de_inferno' },
          { name: 'Overpass', value: 'de_overpass' },
          { name: 'Nuke', value: 'de_nuke' },
          { name: 'Ancient', value: 'de_ancient' },
          { name: 'Anubis', value: 'de_anubis' },
          { name: 'Vertigo', value: 'de_vertigo' }
        )
    ),
  async execute(interaction: ChatInputCommandInteraction) {
    const opponentName = interaction.options.getString('opponent', true);
    const map = interaction.options.getString('map', true);
    const discordId = interaction.user.id;

    try {
      const senderUser = await prisma.user.findUnique({
        where: { discordId },
        include: { team: true }
      });

      if (!senderUser?.team || senderUser.team.ownerId !== discordId) {
        return interaction.reply({ content: 'Only team owners can start matches.', ephemeral: true });
      }

      const opponentTeam = await prisma.team.findUnique({
        where: { name: opponentName },
        include: { players: true }
      });

      if (!opponentTeam) {
        return interaction.reply({ content: `Team **${opponentName}** not found.`, ephemeral: true });
      }

      const embed = LeagueEmbeds.matchChallenge(senderUser.team.name, opponentTeam.name, map);

      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId('accept_match')
          .setLabel('Accept Challenge')
          .setButtonStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('decline_match')
          .setLabel('Decline')
          .setButtonStyle(ButtonStyle.Danger)
      );

      const response = await interaction.reply({
        content: `<@${opponentTeam.ownerId}>`,
        embeds: [embed],
        components: [row],
      });

      const collector = response.createMessageComponentCollector({
        componentType: ComponentType.Button,
        time: 120000,
      });

      collector.on('collect', async (i) => {
        if (i.user.id !== opponentTeam.ownerId) {
          return i.reply({ content: 'Only the opponent team owner can respond.', ephemeral: true });
        }

        if (i.customId === 'accept_match') {
          // CREATE PENDING MATCH (Requires Check-in)
          const match = await prisma.match.create({
            data: {
              map,
              status: 'PENDING',
              team1Id: senderUser.team!.id,
              team2Id: opponentTeam.id,
              checkInExpiresAt: new Date(Date.now() + 10 * 60000), // 10 minutes
              teams: {
                connect: [{ id: senderUser.team!.id }, { id: opponentTeam.id }]
              }
            }
          });

          const checkInRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
            new ButtonBuilder().setCustomId(`checkin_t1_${match.id}`).setLabel(`${senderUser.team!.name} Check-in`).setButtonStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId(`checkin_t2_${match.id}`).setLabel(`${opponentTeam.name} Check-in`).setButtonStyle(ButtonStyle.Primary)
          );

          const checkInEmbed = LeagueEmbeds.base('✅ Match Check-in Phase')
            .setDescription('Both team owners must check in within 10 minutes to start the match.')
            .addFields(
              { name: senderUser.team!.name, value: '⌛ Awaiting...', inline: true },
              { name: opponentTeam.name, value: '⌛ Awaiting...', inline: true }
            );

          await i.update({
            content: `<@${senderUser.discordId}> <@${opponentTeam.ownerId}>`,
            embeds: [checkInEmbed],
            components: [checkInRow],
          });

          // NEW COLLECTOR FOR CHECK-INS
          const checkInCollector = response.createMessageComponentCollector({
            componentType: ComponentType.Button,
            time: 600000, // 10 mins
          });

          checkInCollector.on('collect', async (ci) => {
            const currentMatch = await prisma.match.findUnique({ where: { id: match.id } });
            if (!currentMatch) return;

            if (ci.customId.startsWith('checkin_t1') && ci.user.id === senderUser.discordId) {
              await prisma.match.update({ where: { id: match.id }, data: { team1CheckedIn: true } });
              await ci.reply({ content: '✅ Team 1 Checked in!', ephemeral: true });
            } else if (ci.customId.startsWith('checkin_t2') && ci.user.id === opponentTeam.ownerId) {
              await prisma.match.update({ where: { id: match.id }, data: { team2CheckedIn: true } });
              await ci.reply({ content: '✅ Team 2 Checked in!', ephemeral: true });
            } else {
              return ci.reply({ content: 'This check-in is not for you.', ephemeral: true });
            }

            const updatedMatch = await prisma.match.findUnique({ where: { id: match.id } });
            
            if (updatedMatch?.team1CheckedIn && updatedMatch?.team2CheckedIn) {
              // ALL CHECKED IN - START MATCH
              const server = await prisma.server.findFirst({ where: { status: 'AVAILABLE' } });
              
              if (!server) {
                await interaction.followUp({ content: '❌ Match was ready, but no servers are available now. Please contact staff.' });
                return checkInCollector.stop();
              }

              await prisma.server.update({ where: { id: server.id }, data: { status: 'IN_USE' } });
              await prisma.match.update({ where: { id: match.id }, data: { status: 'ONGOING', serverId: server.id } });

              await response.edit({
                content: `🚀 **Match Started!** Configuration loaded on **${server.name}**.`,
                embeds: [LeagueEmbeds.success('Match Live', `Connect: \`connect ${server.ip}:${server.port}\``)],
                components: []
              });

              const configUrl = `http://bot:3000/api/webhooks/config/${match.id}`;
              await RconService.executeOnServer(server.ip, server.port, server.rconPassword, `matchzy_loadmatch_url "${configUrl}"`);
              
              checkInCollector.stop();
            } else {
              // UPDATE UI WITH PROGRESS
              const updatedEmbed = LeagueEmbeds.base('✅ Match Check-in Phase')
                .addFields(
                  { name: senderUser.team!.name, value: updatedMatch?.team1CheckedIn ? '✅ Ready' : '⌛ Awaiting...', inline: true },
                  { name: opponentTeam.name, value: updatedMatch?.team2CheckedIn ? '✅ Ready' : '⌛ Awaiting...', inline: true }
                );
              await response.edit({ embeds: [updatedEmbed] });
            }
          });

        } else {
          await i.update({ content: `❌ Challenge declined.`, embeds: [], components: [] });
        }
        collector.stop();
      });

    } catch (error) {
      console.error('Start Match Error:', error);
      await interaction.reply({ content: 'An error occurred.', ephemeral: true });
    }
  },
};
