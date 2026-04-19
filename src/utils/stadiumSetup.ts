import { 
  Client, 
  ChannelType, 
  PermissionFlagsBits, 
  CategoryChannel,
  Role,
  Guild
} from 'discord.js';

export class StadiumSetup {
  static async sync(guild: Guild) {
    console.log(`🏟️ Starting Stadium Sync for: ${guild.name}`);

    // 1. ROLES SETUP
    const rolesToCreate = [
      { name: 'Staff/Admin', color: '#E74C3C', permissions: [PermissionFlagsBits.Administrator] },
      { name: 'team-owner', color: '#F1C40F', permissions: [] },
      { name: 'Roadie', color: '#95A5A6', permissions: [] },
      { name: 'Player', color: '#2ECC71', permissions: [] },
      { name: 'Caster', color: '#9B59B6', permissions: [] },
      { name: 'Visitor', color: '#34495E', permissions: [] },
    ];

    for (const roleData of rolesToCreate) {
      const existing = guild.roles.cache.find(r => r.name === roleData.name);
      if (!existing) {
        await guild.roles.create({
          name: roleData.name,
          color: roleData.color as any,
          permissions: roleData.permissions,
          reason: 'Stadium Setup'
        });
        console.log(`✅ Created Role: ${roleData.name}`);
      }
    }

    // 2. CATEGORIES & CHANNELS SETUP
    const categories = [
      {
        name: '🏟️ THE LOBBY',
        channels: [
          { name: 'welcome', type: ChannelType.GuildText },
          { name: 'announcements', type: ChannelType.GuildText },
          { name: 'leaderboard', type: ChannelType.GuildText },
        ]
      },
      {
        name: '⚔️ COMPETITIVE ZONE',
        channels: [
          { name: 'match-challenges', type: ChannelType.GuildText },
          { name: 'scheduling', type: ChannelType.GuildText },
          { name: 'match-history', type: ChannelType.GuildText },
        ]
      },
      {
        name: '🛠️ BACKSTAGE (STAFF)',
        private: true,
        channels: [
          { name: 'admin-logs', type: ChannelType.GuildText },
          { name: 'disputes', type: ChannelType.GuildText },
        ]
      },
      {
        name: '🎧 THE ARENA (VOICE)',
        channels: [
          { name: 'Arena: Team A', type: ChannelType.GuildVoice, userLimit: 5 },
          { name: 'Arena: Team B', type: ChannelType.GuildVoice, userLimit: 5 },
          { name: 'Press Box', type: ChannelType.GuildVoice },
          { name: 'The Stands', type: ChannelType.GuildVoice },
        ]
      }
    ];

    for (const catData of categories) {
      let category = guild.channels.cache.find(c => c.name === catData.name && c.type === ChannelType.GuildCategory) as CategoryChannel;

      if (!category) {
        category = await guild.channels.create({
          name: catData.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: catData.private ? [
            {
              id: guild.id,
              deny: [PermissionFlagsBits.ViewChannel],
            }
          ] : []
        });
        console.log(`✅ Created Category: ${catData.name}`);
      }

      for (const chanData of catData.channels) {
        const existingChan = guild.channels.cache.find(c => c.name === chanData.name && c.parentId === category.id);
        if (!existingChan) {
          await guild.channels.create({
            name: chanData.name,
            type: chanData.type as any,
            parent: category.id,
            userLimit: (chanData as any).userLimit
          });
          console.log(`✅ Created Channel: ${chanData.name}`);
        }
      }
    }

    console.log('🏟️ Stadium Sync Complete!');
  }
}
