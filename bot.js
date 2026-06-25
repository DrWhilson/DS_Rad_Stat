// Предворительные настройки
const Discord = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, Events, GatewayIntentBits } = require('discord.js');
const { ButtonBuilder, ButtonStyle, ActionRowBuilder, SlashCommandBuilder } = require('discord.js');

let config = require('./config.json');
const internal = require('node:stream');

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMembers,
	]
});

let token = config.token;

client.commands = new Collection();

let newMemberRow = [];

// Загрузка файлов команд
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);
console.log(`[INFO] Загрузка файлов комманды`);

for (const folder of commandFolders) {
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		const command = require(filePath);
		// Set a new item in the Collection with the key as the command name and the value as the exported module
		if ('data' in command && 'execute' in command) {
			client.commands.set(command.data.name, command);
		} else {
			console.log(`[WARN] Комманда в ${filePath} не имеет поля data или exexute`);
		}
	}
}

// Отклик на команды
client.on(Events.InteractionCreate, async interaction => {
	console.log(`[INFO] Полученна комманда [${interaction.commandName}]`);
	if (interaction.isChatInputCommand()) { //Обработка команд чата
		const command = interaction.client.commands.get(interaction.commandName);

		if (!command) {
			console.error(`[WARN] Не найдена комманда ${interaction.commandName}`);
			return;
		}

		try {
			await command.execute(interaction);
		} catch (error) {
			console.log(`[WARN] Команда не выполнена, произошла неизвестная ошибка.`);
			await interaction.reply({ content: '[WARN] Ошибка при выполнении команды', ephemeral: true });
		}
	} else if (interaction.isButton) { //Обработка команд кнопок
		const buttonId = interaction.customId;

		if (!buttonId) {
			console.error(`[WARN] Не найдена кномка ${buttonId}`);
			return;
		}

		if (!newMemberRow.includes(interaction.member)) {
			await interaction.member.guild.systemChannel.send({ content: `[WARN] ${interaction.member} Вы не можете использоватеь это`, ephemeral: true })
			return;
		} else {
			newMemberRow.pop(interaction.member);
		}

		try {
			let roleId;
			if (buttonId === 'male') {
				roleId = '977255740358160445';
			} else if (buttonId === 'fmale') {
				roleId = '977255887041343511';
			}

			if (roleId) {
				const role = interaction.member.guild.roles.cache.get(roleId);
				if (role) {
					await interaction.member.roles.add(role);
				}
			}
		} catch (error) {
			console.log(`[WARN] Команда не выполнена, произошла неизвестная ошибка.`);
			await interaction.member.guild.systemChannel.send({ content: '[WARN] Ошибка при выполнении команды', ephemeral: true });

		}
	} else if (interaction.isStringSelectMenu()) { //Обработка команд меню выбора
	} else {
		console.log('[WARN] Полученная команда не является типовым взаимодействием');
	}
});

// Присоеденение нового участника
client.on(Events.GuildMemberAdd, async member => {
	console.log(`[INFO] У нас новый Имперец - ${member.user.globalName}!`);

	const row = new ActionRowBuilder()
		.addComponents(
			new ButtonBuilder()
				.setCustomId('male')
				.setLabel('Милорд')
				.setStyle(ButtonStyle.Primary),
			new ButtonBuilder()
				.setCustomId('fmale')
				.setLabel('Миледи')
				.setStyle(ButtonStyle.Primary),
		);

	if (member) {
		newMemberRow.push(member);
	}

	await member.guild.systemChannel.send({
		content: `Приветствуем в Großes Imperium, ${member.user}!\nОзнакомтесь с уставом Империи.\nПожалуйста, выберите как к вам обращаться:`,
		components: [row]
	});

	var role = member.guild.roles.cache.find(role => role.name === "Рядовой Империи");
	await member.roles.add(role);
	await member.setNickname(`Рядовой ${member.user.globalName}`);
});

// Запуск бота
client.login(token); // Авторизация бота
client.once(Events.ClientReady, c => { console.log("[INFO] " + client.user.username + " запустился"); });
