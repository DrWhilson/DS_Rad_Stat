const { SlashCommandBuilder } = require('discord.js');
const { getPremission, getPriority, getRolePriority } = require('../../getprem.js');

const ComandName = 'changename';
const OptionOneName = 'username';
const OptionTwoName = 'newusername';

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Изменить имя пользователю')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, которому нужно сменить имя')
				.setRequired(true))
		.addStringOption(Option =>
			Option.setName(OptionTwoName)
				.setDescription('Новое имя пользователя')
				.setRequired(true)),
	async execute(interaction) {
		// Проверка наличия у пользователя прав на использование команды
		if (!getPremission(interaction.member).includes(ComandName)) {
			await interaction.reply({ content: '[WARN] У вас недостаточно прав, для использования этой команды.', ephemeral: true });
			return;
		}

		// Проверка аргументов
		const target = interaction.options.getMentionable(OptionOneName);
		const newtargetname = interaction.options.getString(OptionTwoName);

		// Проверка ранга пользователя
		if (getPriority(interaction.member) <= getPriority(target)) {
			await interaction.reply({ content: '[WARN] У вас слишком низкая роль.', ephemeral: true });
			return;
		}

		if (target == interaction.member) {
			await interaction.reply({ content: '[WARN] Это так не работает!.', ephemeral: true });
			return;
		}

		// Исполнение команды
		await target.setNickname(newtargetname);
		await interaction.reply(`${interaction.member} меняет имя пользователю ${target} на ${newtargetname}.`);
	},
};
