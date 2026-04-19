import { EmbedBuilder, ColorResolvable } from 'discord.js';

export const COLORS = {
  SUCCESS: '#2ECC71' as ColorResolvable,
  ERROR: '#E74C3C' as ColorResolvable,
  INFO: '#3498DB' as ColorResolvable,
  WARNING: '#F1C40F' as ColorResolvable,
  ACCENT: '#9B59B6' as ColorResolvable,
  LEAGUE: '#5865F2' as ColorResolvable,
};

export class LeagueEmbeds {
  static base(title: string, color: ColorResolvable = COLORS.LEAGUE) {
    return new EmbedBuilder()
      .setTitle(title)
      .setColor(color)
      .setTimestamp()
      .setFooter({ text: 'CPDS League Management' });
  }

  static success(title: string, description: string) {
    return this.base(title, COLORS.SUCCESS).setDescription(description);
  }

  static error(title: string, description: string) {
    return this.base(title, COLORS.ERROR).setDescription(description);
  }

  static playerProfile(username: string, avatarUrl: string, stats: any, teamName: string | null) {
    const kd = (stats.kills / (stats.deaths || 1)).toFixed(2);
    const adr = (stats.damage / (stats.roundsPlayed || 1)).toFixed(1);
    return this.base(`👤 Player Profile: ${username}`)
      .setThumbnail(avatarUrl)
      .addFields(
        { name: '⭐ League Elo', value: `**${stats.elo}**`, inline: true },
        { name: '🎯 K/D Ratio', value: `**${kd}**`, inline: true },
        { name: '🔥 ADR', value: `**${adr}**`, inline: true },
        { name: '🎖️ MVPs', value: `**${stats.mvps}**`, inline: true },
        { name: '🛡️ Team', value: teamName || '*No Team*', inline: true },
        { name: '⚔️ Combat Stats', value: `Kills: \`${stats.kills}\` • Deaths: \`${stats.deaths}\` • Rounds: \`${stats.roundsPlayed}\``, inline: false },
        { name: '🔗 Steam Integration', value: stats.steamId ? `✅ \`${stats.steamId}\`` : '❌ Not Linked', inline: false }
      );
  }

  static teamRoster(team: any) {
    const playerList = team.players.map((p: any) => 
      `<@${p.discordId}> • Elo: **${p.elo}**`
    ).join('\n') || '*No players registered.*';

    return this.base(`🛡️ Team Roster: ${team.name}`)
      .addFields(
        { name: '📊 Standings', value: `Elo: **${team.elo}**\nWins: \`${team.wins}\` • Losses: \`${team.losses}\``, inline: false },
        { name: '👥 Members', value: playerList, inline: false }
      );
  }

  static matchChallenge(challengerTeam: string, opponentTeam: string, map: string) {
    const mapImages: Record<string, string> = {
      'de_mirage': 'https://clan.cloudflare.steamstatic.com/images/43430852/e5e2e85a06584288b48f98018e6c469b61d2d385.jpg',
      'de_inferno': 'https://clan.cloudflare.steamstatic.com/images/43430852/6f888365697d09265103a890a6e0c034226d97c7.jpg',
      'de_nuke': 'https://clan.cloudflare.steamstatic.com/images/43430852/e0e98030f04e38c983a54d6e1a0658c48a735661.jpg',
    };

    const embed = this.base('⚔️ Match Challenge Received!', COLORS.ERROR)
      .setDescription(`**${challengerTeam}** has issued a challenge to **${opponentTeam}**!`)
      .addFields(
        { name: '🗺️ Map Selection', value: `\`${map}\``, inline: true },
        { name: '⏱️ Response Required', value: 'You have 2 minutes to accept.', inline: true }
      );

    if (mapImages[map]) {
      embed.setImage(mapImages[map]);
    }

    return embed;
  }
}
