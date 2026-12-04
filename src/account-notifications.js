const notificationsEnabled = notifications => notifications?.enabled !== false;

function configureAccountNotificationPermissions(accountSession, getAccount) {
	const allowed = permission => {
		if (permission !== 'notifications') return true;
		const account = getAccount();
		return !!account && notificationsEnabled(account.notifications);
	};
	accountSession.setPermissionCheckHandler((_contents, permission) => allowed(permission));
	accountSession.setPermissionRequestHandler((_contents, permission, callback) => callback(allowed(permission)));
}

module.exports = { notificationsEnabled, configureAccountNotificationPermissions };
