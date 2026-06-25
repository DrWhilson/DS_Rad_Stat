const { SlashCommandBuilder } = require('discord.js');
const { AudioPlayerStatus } = require('@discordjs/voice');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Остановить проигрывание'),
    async execute(interaction) {
        const playerData = interaction.client.players.get(interaction.guild.id);
        if (!playerData || !playerData.player) {
            return interaction.reply({ content: 'Ничего не играет.', ephemeral: true });
        }

        playerData.player.stop();
        delete playerData.player;
        await interaction.reply('⏹️ Воспроизведение остановлено.');
    },
};
