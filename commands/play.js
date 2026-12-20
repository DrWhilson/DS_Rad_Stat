const path = require('node:path');
const fs = require('node:fs');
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
            // 3. Ищем канал "Радиорубка"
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

        // 5. Загружаем файлы из папок music и noises
        const musicDir = path.join(__dirname, '../music');
        const noiseDir = path.join(__dirname, '../noises');

        const musicFiles = fs.readdirSync(musicDir).filter(f => f.match(/\.(mp3|wav|ogg|m4a)$/i));
        const noiseFiles = fs.readdirSync(noiseDir).filter(f => f.match(/\.(mp3|wav|ogg|m4a)$/i));

        if (musicFiles.length === 0) {
            return interaction.reply({ content: '❌ В папке music нет аудиофайлов.', ephemeral: true });
        }

        // Создаем аудио-плеер
        const player = createAudioPlayer({
            behaviors: { noSubscriber: NoSubscriberBehavior.Pause },
        });

        let musicIndex = 0;

        function playNextMusic() {
            // Включаем трек из папки music
            const musicFile = musicFiles[musicIndex];
            musicIndex = (musicIndex + 1) % musicFiles.length; // циклическое переключение
            const musicPath = path.join(musicDir, musicFile);
            const musicResource = createAudioResource(musicPath);

            player.play(musicResource);

            // После завершения трека включаем случайный звук из noises (если есть)
            player.once(AudioPlayerStatus.Idle, () => {
                if (noiseFiles.length > 0) {
                    const noiseFile = noiseFiles[Math.floor(Math.random() * noiseFiles.length)];
                    const noisePath = path.join(noiseDir, noiseFile);
                    const noiseResource = createAudioResource(noisePath);
                    player.play(noiseResource);
                }
                // После звука (или сразу, если noises нет) идёт следующий трек
                player.once(AudioPlayerStatus.Idle, () => {
                    playNextMusic();
                });
            });
        }

        // Логирование состояния плеера
        // player.on('stateChange', (oldState, newState) => {
        //     console.log(`[Player] Состояние изменилось: ${oldState.status} -> ${newState.status}`);
        // });
        //
        // player.on(AudioPlayerStatus.Idle, () => {
        //     console.log(`[Player] Плеер в состоянии Idle`);
        // });

        player.on('error', (error) => {
            console.error(`[Player] Ошибка:`, error);
        });

        // Начинаем воспроизведение
        playNextMusic();

        playerData.player = player;
        connection.subscribe(player);

        await interaction.reply(`▶️ Вещание начинается! Сегодня в программе ${musicFiles.length} прекрасных композиций предоставленных вам нашим Высшем Командованием!`);
    },
};
