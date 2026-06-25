const { SlashCommandBuilder } = require('discord.js');
const { getPremission, getPriority } = require('../../getprem.js');

const ComandName = 'thanksobk';
const OptionOneName = 'username';
const OptionTwoName = 'reason';

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Объявить пользователю благодарность от OBK')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, который заслужил благодарность')
				.setRequired(true))
		.addStringOption(Option =>
			Option.setName(OptionTwoName)
				.setDescription('Заслуга пользователя')),
	async execute(interaction) {
		// Проверка наличия у пользователя прав на использование команды
		if (!getPremission(interaction.member).includes(ComandName)) {
			await interaction.reply({ content: '[WARN] У вас недостаточно прав, для использования этой команды.', ephemeral: true });
			return;
		}

		// Проверка аргументов
		const target = interaction.options.getMentionable(OptionOneName);
		reason = interaction.options.getString(OptionTwoName);

		// Проверка ранга пользователя
		if (target == interaction.member) {
			await interaction.reply({ content: '[WARN] Это так не работает!.', ephemeral: true });
			return;
		}

		if (getPriority(interaction.member) < getPriority(target)) {
			await interaction.reply({ content: '[WARN] У вас слишком низкая роль.', ephemeral: true });
			return;
		}

		if (!reason) {
			reason = "За образцовую службу Великой Империи.";
		}

		// Исполнение команды
		var thanksrole = interaction.member.guild.roles.cache.find(role => role.name === "Благодарность от OBK");

		await interaction.reply(`${interaction.member} объявляет ${target} ${thanksrole} ${reason}.`);
	},
};
