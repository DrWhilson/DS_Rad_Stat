const { SlashCommandBuilder } = require('discord.js');
const { getPremission, getPriority } = require('../../getprem.js');

const ComandName = 'report'
const OptionOneName = 'username'

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Подать жалобу на пользователя')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, на которого подаётся жалоба')
				.setRequired(true)),
	async execute(interaction) {
		// Проверка наличия у пользователя прав на использование команды
		if (!getPremission(interaction.member).includes(ComandName)) {
			await interaction.reply({ content: '[WARN] У вас недостаточно прав, для использования этой команды.', ephemeral: true });
			return;
		}

		// Проверка аргументов
		const target = interaction.options.getMentionable(OptionOneName);

		// Проверка ранга пользователя
		if (target == interaction.member) {
			await interaction.reply({ content: '[WARN] Зачем же подставлять себя?.', ephemeral: true });
			return;
		}

		// Исполнение команды
		await interaction.reply(`${interaction.member} подал жалобу за несоблюдение устава Великой Империи ${target}.`);
	},
};
