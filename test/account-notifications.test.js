const { test } = require('node:test');
const assert = require('node:assert/strict');
const { notificationsEnabled, configureAccountNotificationPermissions } = require('../src/account-notifications');

test('a preferência de novas contas respeita a opção desativada', () => {
	assert.equal(notificationsEnabled({ enabled: false }), false);
	assert.equal(notificationsEnabled({ enabled: true }), true);
	assert.equal(notificationsEnabled(undefined), true);
});

test('permissões acompanham cada conta e suas alterações', () => {
	const accounts = [{ id: 'a', notifications: { enabled: false } }, { id: 'b', notifications: { enabled: true } }];
	const createSession = id => {
		const session = {
			setPermissionCheckHandler(handler) { this.check = handler; },
			setPermissionRequestHandler(handler) { this.request = handler; }
		};
		configureAccountNotificationPermissions(session, () => accounts.find(account => account.id === id));
		return session;
	};
	const a = createSession('a');
	const b = createSession('b');
	const request = (session, permission) => {
		let result;
		session.request(null, permission, value => { result = value; });
		return result;
	};
	assert.equal(a.check(null, 'notifications'), false);
	assert.equal(request(a, 'notifications'), false);
	assert.equal(b.check(null, 'notifications'), true);
	assert.equal(request(b, 'notifications'), true);
	assert.equal(a.check(null, 'media'), true);
	assert.equal(request(a, 'display-capture'), true);
	accounts[0].notifications.enabled = true;
	accounts[1].notifications.enabled = false;
	assert.equal(request(a, 'notifications'), true);
	assert.equal(b.check(null, 'notifications'), false);
	accounts.shift();
	assert.equal(a.check(null, 'notifications'), false);
});
