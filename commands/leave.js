const { SlashCommandBuilder } = require('discord.js');
const { getVoiceConnection } = require('@discordjs/voice');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leave')
        .setDescription('Отключить бота от голосового канала'),
    async execute(interaction) {
        const connection = getVoiceConnection(interaction.guild.id);
        if (!connection) {
            return interaction.reply({ content: 'Я не подключён к каналу.', ephemeral: true });
        }

        connection.destroy();
        interaction.client.players.delete(interaction.guild.id);
        await interaction.reply('👋  На сегодня вещание завершается. До новых встреч, Граждане!.');
    },
};
