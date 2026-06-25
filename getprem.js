const Discord = require('discord.js');

// Функции для обработки прав
class ImpRole {
	constructor(name, roleID, priority) {
		this.name = name;
		this.roleID = roleID;
		this.priority = priority;
	}

	getprimrssion() {
		let prem = [];
		switch (this.priority) {
			case 5:
				prem.push("ban");
				prem.push("unban");
				prem.push("thanksobk");
			case 4:
				prem.push("changename");
				prem.push("changerole");
			case 3:
				prem.push("timeout");
				prem.push("thankssvb")
			case 2:
				prem.push("warning");
			case 1:
				prem.push("recommendation");
			case 0:
				prem.push("report");
				break;
			default: break;
		}
		return prem;
	}

	getpriority() {
		return this.priority;
	}
}

let RoleList = [];
RoleList.push(new ImpRole("Рядовой", "695300602111983676", 0));
RoleList.push(new ImpRole("Доктор", "877471486607253564", 0));
RoleList.push(new ImpRole("Генерал", "690975157103099954", 2));
RoleList.push(new ImpRole("Капитан", "683658771146604554", 2));
RoleList.push(new ImpRole("Офицер", "996799667083952188", 3));
RoleList.push(new ImpRole("Сотрудник ОПР", "1040957323377660005", 3));
RoleList.push(new ImpRole("Офицер", "996800649847111740", 4));
RoleList.push(new ImpRole("Оберстгруппенфюрер", "680403803287322645", 4));
RoleList.push(new ImpRole("Глава СБ", "1079805220709736458", 5));
RoleList.push(new ImpRole("Großmarschall", "680403107913531402", 5));
RoleList.push(new ImpRole("Großadmiral", "680402611953860692", 5));

function getUserPrimaryRole(member) {
	rolesID = member.roles.cache.map(role => role.id)

	const PrimaryRole = [];
	for (let obj1 of rolesID) {
		for (let obj2 of RoleList) {
			if (obj1 === obj2.roleID) {
				PrimaryRole.push(obj2);
				break;
			}
		}
	}
	return PrimaryRole[0];
}

function getPremission(user) {
	userrole = getUserPrimaryRole(user);
	return userrole.getprimrssion();
}

function getPriority(user) {
	userrole = getUserPrimaryRole(user);
	return userrole.getpriority();
}

function getRolePriority(roleId) {
	for (let role of RoleList) {
		if (role.roleID == roleId) {
			return role.getpriority();
		}
	}
	return 0;
}

function isRole(roleId) {
	for (let role of RoleList) {
		if (role.roleID == roleId) {
			return true;
		}
	}
	return false;
}

function getRolePrefix(roleId) {
	for (let role of RoleList) {
		if (role.roleID == roleId) {
			return role.name;
		}
	}
	return "NaN";
}

module.exports = { getUserPrimaryRole, getPremission, getPriority, getRolePriority, isRole, getRolePrefix };
