const { SlashCommandBuilder } = require('discord.js');
const { getPremission, getPriority } = require('../../getprem.js');

const ComandName = 'ban';
const OptionOneName = 'username';

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Заблокировать пользователя')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, который должен быть заблокирован')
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
		if (getPriority(interaction.member) <= getPriority(target)) {
			await interaction.reply({ content: '[WARN] У вас слишком низкая роль.', ephemeral: true });
			return;
		}

		if (target == interaction.member) {
			await interaction.reply({ content: '[WARN] Это так не работает!.', ephemeral: true });
			return;
		}

		// Исполнение команды
		await interaction.reply(`По решению ${interaction.member} пользователь ${target} направлен на принудительные социально-полезные работы.`);
		await target.ban();
	},
};
