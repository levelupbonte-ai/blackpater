import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signupsOpen } from '../api/_lib/signups.js';

const cfg = { publishableKey: 'sb_publishable_test', siteKey: 'lu_test_' + 'a'.repeat(48) };
const reply = (status, body) => async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

test('asks LevelUp with the site key, server side only', async () => {
  let seen;
  const fetch = async (url, init) => {
    seen = { url, init };
    return new Response(JSON.stringify({ open: true }), { status: 200 });
  };
  assert.deepEqual(await signupsOpen({ fetch, getConfig: () => cfg }), { open: true });
  assert.match(seen.url, /\/rest\/v1\/rpc\/site_signups_open$/);
  assert.deepEqual(JSON.parse(seen.init.body), { p_key: cfg.siteKey });
});

test('closed only when LevelUp clearly says so', async () => {
  assert.deepEqual(await signupsOpen({ fetch: reply(200, { open: false }), getConfig: () => cfg }), { open: false });
});

test('stays open when LevelUp is unreachable, errors, or no key is set', async () => {
  assert.deepEqual(await signupsOpen({ fetch: reply(500, { message: 'x' }), getConfig: () => cfg }), { open: true });
  assert.deepEqual(await signupsOpen({ fetch: reply(403, { code: 'PT403' }), getConfig: () => cfg }), { open: true });
  assert.deepEqual(await signupsOpen({ fetch: async () => { throw new TypeError('Failed to fetch'); }, getConfig: () => cfg }), { open: true });
  let called = false;
  assert.deepEqual(await signupsOpen({ fetch: async () => { called = true; }, getConfig: () => ({ ...cfg, siteKey: undefined }) }), { open: true });
  assert.equal(called, false);
});
