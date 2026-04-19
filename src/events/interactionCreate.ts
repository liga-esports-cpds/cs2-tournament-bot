import { Interaction, Events } from 'discord.js';

export default {
  name: Events.InteractionCreate,
  async execute(interaction: Interaction) {
    if (!interaction.isChatInputCommand()) return;

    console.log(`Command received: /${interaction.commandName} by ${interaction.user.tag}`);

    const client = interaction.client as any;
    const command = client.commands.get(interaction.commandName);

    if (!command) {
      console.error(`No command matching ${interaction.commandName} was found.`);
      return;
    }

    try {
      await command.execute(interaction);
      console.log(`Command /${interaction.commandName} executed successfully.`);
    } catch (error) {
      console.error(`Error executing /${interaction.commandName}:`, error);
      
      const errorMsg = 'There was an error while executing this command!';
      
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: errorMsg, ephemeral: true }).catch(() => {});
      } else {
        await interaction.reply({ content: errorMsg, ephemeral: true }).catch(() => {});
      }
    }
  },
};
