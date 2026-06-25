const path = require('node:path');
const { SlashCommandBuilder, ChannelType } = require('discord.js');
const {
    joinVoiceChannel,
    getVoiceConnection,
    createAudioPlayer,
    createAudioResource,
    AudioPlayerStatus,
    NoSubscriberBehavior,
} = require('@discordjs/voice');

const RADIO_CHANNEL_NAME = 'Радиорубка';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Начать эфир'),
    async execute(interaction) {
        const guild = interaction.guild;
        let playerData = interaction.client.players.get(guild.id);

        // 1. Если уже подключены и играем — сообщаем
        if (playerData?.player) {
            return interaction.reply({ content: '▶️ Уже играет на повторе.', ephemeral: true });
        }

        // 2. Если соединение есть, но плеера нет — просто запускаем плеер
        let connection = getVoiceConnection(guild.id);

        if (!connection) {
            // 3. Ищем канал "Радиоэфир"
            const radioChannel = guild.channels.cache.find(
                c => c.name === RADIO_CHANNEL_NAME && c.type === ChannelType.GuildVoice
            );

            if (!radioChannel) {
                return interaction.reply({
                    content: `❌ Голосовой канал **${RADIO_CHANNEL_NAME}** не найден на этом сервере.`,
                    ephemeral: true,
                });
            }

            // 4. Подключаемся
            connection = joinVoiceChannel({
                channelId: radioChannel.id,
                guildId: guild.id,
                adapterCreator: guild.voiceAdapterCreator,
                selfDeaf: false,
            });

            playerData = { connection };
            interaction.client.players.set(guild.id, playerData);
        }

        // 5. Создаём плеер и зацикливаем файл
        const filePath = path.join(__dirname, '../music/', 'Beholder.mp3');
        const createResource = () => createAudioResource(filePath);

        const player = createAudioPlayer({
            behaviors: { noSubscriber: NoSubscriberBehavior.Pause },
        });

        // Логирование состояния плеера
        player.on('stateChange', (oldState, newState) => {
            console.log(`[Player] Состояние изменилось: ${oldState.status} -> ${newState.status}`);
        });

        player.on(AudioPlayerStatus.Idle, () => {
            console.log(`[Player] Плеер в состоянии Idle, запускаю заново...`);
            player.play(createResource());
        });

        player.on('error', (error) => {
            console.error(`[Player] Ошибка:`, error);
            player.play(createResource());
        });

        console.log(`[DEBUG] Создаю ресурс из файла: ${filePath}`);
        const resource = createResource();
        console.log(`[DEBUG] Ресурс создан, запускаю плеер...`);

        player.play(resource);
        console.log(`[DEBUG] Плеер запущен`);

        player.play(createResource());
        player.on(AudioPlayerStatus.Idle, () => player.play(createResource()));
        player.on('error', err => {
            console.error('[Player error]', err);
            player.play(createResource());
        });

        playerData.player = player;
        connection.subscribe(player);

        await interaction.reply(`▶️ Начал эфир`);
    },
};
