const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { stripTypeScriptTypes } = require('node:module');

// Strip types and inject the two module dependencies into an isolated store per test.
const source = stripTypeScriptTypes(
	readFileSync(`${__dirname}/../src/google-sheets/google-session.ts`, 'utf8'),
).replace(/^import .*;$/gm, '').replace(/^export /gm, '') + `
Object.assign(exports, { connect, disconnect, getSession, getSessionSnapshot, subscribeToSession });
`;

function setup(stored, requestGoogleSession) {
	const storage = new Map(stored === undefined ? [] : [['session', stored]]);
	const exports = {};
	runInNewContext(source, {
		exports, Date,
		sessionStorage: {
			getItem: (key) => storage.get(key) ?? null,
			setItem: (key, value) => storage.set(key, value),
			removeItem: (key) => storage.delete(key),
		},
		sessionStorageKey: 'session', requestGoogleSession,
	});
	return { ...exports, storage };
}
const token = (remaining) => ({ accessToken: 'token', expiresAt: Date.now() + remaining });

test('valid stored tokens need no authorization', async () => {
	const value = token(120_000);
	const api = setup(JSON.stringify(value), () => assert.fail('Unexpected authorization'));
	assert.equal((await api.getSession()).accessToken, value.accessToken);
});

test('expired and nearly expired tokens refresh once for concurrent callers', async () => {
	for (const remaining of [-1000, 30_000]) {
		let complete;
		let calls = 0;
		const api = setup(JSON.stringify(token(remaining)), (refresh) => {
			assert.equal(refresh, true);
			calls++;
			return new Promise((resolve) => { complete = resolve; });
		});
		let notifications = 0;
		api.subscribeToSession(() => notifications++);
		const first = api.getSession();
		const second = api.getSession();
		const renewed = token(3_600_000);
		complete(renewed);
		assert.equal(await first, renewed);
		assert.equal(await second, renewed);
		assert.equal(calls, 1);
		assert.equal(notifications, 1);
		assert.deepEqual(JSON.parse(api.storage.get('session')), renewed);
	}
});

test('refresh failure rejects callers and allows an explicit reconnect', async () => {
	let calls = 0;
	const renewed = token(3_600_000);
	const api = setup(JSON.stringify(token(-1000)), async () => {
		if (++calls === 1) throw new Error('popup closed');
		return renewed;
	});
	await assert.rejects(api.getSession(), /popup closed/);
	assert.equal(api.getSessionSnapshot(), null);
	assert.equal(api.storage.has('session'), false);
	assert.equal(await api.connect(), renewed);
});

test('disconnect prevents a pending authorization from restoring the session', async () => {
	let complete;
	const api = setup(undefined, () => new Promise((resolve) => { complete = resolve; }));
	const pending = api.connect();
	api.disconnect();
	complete(token(3_600_000));
	await assert.rejects(pending, /disconnected/);
	assert.equal(api.getSessionSnapshot(), null);
	assert.equal(api.storage.has('session'), false);
});

test('malformed storage and signed-out access do not trigger a popup', async () => {
	for (const stored of ['{invalid', '{"accessToken":123,"expiresAt":5}', undefined]) {
		const api = setup(stored, () => assert.fail('Unexpected authorization'));
		assert.equal(api.getSessionSnapshot(), null);
		await assert.rejects(api.getSession(), /Connect Google Sheets/);
	}
});
