const { SlashCommandBuilder } = require('discord.js');
const { getPremission, getPriority, getRolePriority, isRole } = require('../../getprem.js');

const ComandName = 'recommendation';
const OptionOneName = 'username';
const OptionTwoName = 'userrole';

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Рекомендовать пользователя к должности')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, которому вы хотите выдать рекомендацию')
				.setRequired(true))
		.addRoleOption(Option =>
			Option.setName(OptionTwoName)
				.setDescription('Должность, рекомендуема пользователю')
				.setRequired(true)),
	async execute(interaction) {
		// Проверка наличия у пользователя прав на использование команды
		if (!getPremission(interaction.member).includes(ComandName)) {
			console.log("[WARN] У пользователя недостаточно прав");
			await interaction.reply({ content: '[WARN] У вас недостаточно прав, для использования этой команды.', ephemeral: true });
			return;
		}

		// Проверка аргументов
		const target = interaction.options.getMentionable(OptionOneName);
		const targetRole = interaction.options.getRole(OptionTwoName);

		// Проверка ранга пользователя
		if (getPriority(interaction.member) <= getPriority(target)) {
			await interaction.reply({ content: '[WARN] У вас слишком низкая должность.', ephemeral: true });
			return;
		}

		if (!isRole(targetRole)) {
			await interaction.reply({ content: '[WARN] Это не должность.', ephemeral: true });
			return;
		}

		if (getPriority(interaction.member) < getRolePriority(targetRole)) {
			await interaction.reply({ content: '[WARN] Вы не можете рекомендовать пользователю эту должность.', ephemeral: true });
			return;
		}

		if (target == interaction.member) {
			await interaction.reply({ content: '[WARN] Это так не работает!.', ephemeral: true });
			return;
		}

		// Исполнение команды
		await interaction.reply(`${interaction.member} рекомендует назначить ${target} на должность ${targetRole}.`);

	},
};
