const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, Events, GatewayIntentBits } = require('discord.js');
const config = require('./config.json');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates, 
    ]
});

client.commands = new Collection();

// Хранилище плееров по серверам (guildId -> { player, connection, resource })
client.players = new Collection();

// Загрузка команд
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);
console.log(`[INFO] Загрузка файлов команд`);

for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
        } else {
            console.log(`[WARN] Команда в ${filePath} не имеет data или execute`);
        }
    }
}

// Обработка slash-команд
client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        await interaction.reply({ content: '[WARN] Ошибка при выполнении команды', ephemeral: true });
    }
});

client.once(Events.ClientReady, c => {
    console.log(`[INFO] ${c.user.username} запустился`);
});

client.login(config.token);
