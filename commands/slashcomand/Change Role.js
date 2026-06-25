const { SlashCommandBuilder } = require('discord.js');
const { getUserPrimaryRole, getPremission, getPriority, getRolePriority, isRole, getRolePrefix } = require('../../getprem.js');

const ComandName = 'changerole';
const OptionOneName = 'username';
const OptionTwoName = 'userrole';

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Назначить пользователя на должность')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, которому вы хотите назначить на новую должность')
				.setRequired(true))
		.addRoleOption(Option =>
			Option.setName(OptionTwoName)
				.setDescription('Должность, выдаваемаю пользователю')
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
			await interaction.reply({ content: '[WARN] У вас слишком низкая роль.', ephemeral: true });
			return;
		}

		if (!isRole(targetRole)) {
			await interaction.reply({ content: '[WARN] Это не должность.', ephemeral: true });
			return;
		}

		if (getPriority(interaction.member) <= getRolePriority(targetRole)) {
			await interaction.reply({ content: '[WARN] Вы не можете назначить пользователю эту должность.', ephemeral: true });
			return;
		}

		if (target == interaction.member) {
			await interaction.reply({ content: '[WARN] Это так не работает!.', ephemeral: true });
			return;
		}

		// Исполнение команды
		// Определение нового имени
		let oldname = target.nickname;
		let newpref = getRolePrefix(targetRole);
		const words1 = oldname.split(/\s+/);
		const words2 = getUserPrimaryRole(target).name.split(/\s+/);

		const difference = (words1.filter(word => !words2.includes(word)).concat(words2.filter(word => !words1.includes(word)))).join(' ');

		await target.setNickname(`${newpref} ${difference}`);

		// Обновление роли
		var newrole = target.guild.roles.cache.find(role => role === targetRole);
		var oldrole = target.guild.roles.cache.find(role => role.id === getUserPrimaryRole(target).roleID);

		await target.roles.remove(oldrole);
		await target.roles.add(newrole);

		// Отчёт
		await interaction.reply(`${interaction.member} назначает ${target} должость ${targetRole}.`);
	},
};
