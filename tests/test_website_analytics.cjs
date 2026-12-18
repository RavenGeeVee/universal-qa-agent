const assert = require('node:assert/strict');
const test = require('node:test');
const { initializeAnalytics } = require('../docs/analytics.js');

const key = 'uqa-website-analytics-v1';
const id = 'af853cc6-62ab-45c4-b149-897fe72d51a0';

function emitter() {
  const handlers = new Map();
  return {
    disabled: false,
    setAttribute() {},
    addEventListener(type, handler) {
      handlers.set(type, [...(handlers.get(type) || []), handler]);
    },
    emit(type, event = {}) {
      for (const handler of handlers.get(type) || []) handler(event);
    },
  };
}

function browser({ saved = null, navigator = {}, fetch, storageError = false } = {}) {
  const elements = Object.fromEntries(['analytics', 'analytics-status', 'analytics-enable', 'analytics-disable']
    .map(name => [name, emitter()]));
  const calls = [];
  const storage = new Map(saved === null ? [] : [[key, saved]]);
  const timers = new Map();
  let timerId = 0;
  const win = {
    ...emitter(), navigator, document: { ...emitter(), getElementById: name => elements[name] },
    crypto: { randomUUID: () => id }, AbortController,
    location: { href: 'https://example.test/?private=secret#confidential' },
    localStorage: {
      getItem: name => storage.get(name) || null,
      setItem(name, value) { if (storageError) throw new Error('storage blocked'); storage.set(name, value); },
    },
    setTimeout: callback => { timers.set(++timerId, callback); return timerId; },
    clearTimeout: value => timers.delete(value),
    fetch: (...args) => { calls.push(args); return fetch ? fetch(...args) : Promise.resolve({ ok: true }); },
  };
  initializeAnalytics(win);
  return { win, calls, elements, storage, timers,
    enable: () => elements['analytics-enable'].emit('click'),
    disable: () => elements['analytics-disable'].emit('click'),
    copy: detail => win.document.emit('uqa-command-copied', { detail }),
    click: href => win.document.emit('click', { target: { closest: () => ({ href }) } }),
  };
}

test('website is silent without explicit consent, including clicks', () => {
  const app = browser();
  app.copy('command-npm');
  app.click('https://github.com/RavenGeeVee/universal-qa-agent/discussions/1');
  assert.deepEqual(app.calls, []);
  assert.equal(app.storage.size, 0);
});

test('consent enables only fixed events and allowlisted command metadata', () => {
  const app = browser();
  app.enable();
  app.copy('command-npm');
  app.copy('private-repo-or-arbitrary-command');
  app.click('https://github.com/RavenGeeVee/universal-qa-agent/discussions/1');
  app.click('https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/local-development.md#npm-personal-skills');
  app.click('https://example.test/private');
  const events = app.calls.map(([, options]) => JSON.parse(options.body));
  assert.deepEqual(events.map(event => event.event), ['uqa_website_page_view', 'uqa_website_install_copied',
    'uqa_website_community_clicked', 'uqa_website_setup_guide_clicked']);
  assert.deepEqual(events[1], {
    api_key: 'phc_zVZBiyzErKGh5GWJuEgXYjxPXzFaRMQAoBbFUr4QjeGC',
    distinct_id: `web-${id}`, event: 'uqa_website_install_copied',
    properties: { surface: 'website', method: 'npm', action: 'install',
      $geoip_disable: true, $ip: null, $process_person_profile: false },
  });
  for (const [endpoint, options] of app.calls) {
    assert.equal(endpoint, 'https://us.i.posthog.com/i/v0/e/');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.equal(options.redirect, 'error');
    assert.ok(!options.body.includes('secret'));
  }
});

test('saved consent resumes, but malformed consent and browser privacy signals fail closed', () => {
  const saved = JSON.stringify({ version: 1, enabled: true, id });
  assert.equal(browser({ saved }).calls.length, 1);
  for (const value of ['broken json', '{}', JSON.stringify({ version: 1, enabled: true, id: 'email@example.test' })]) {
    assert.equal(browser({ saved: value }).calls.length, 0);
  }
  for (const navigator of [{ doNotTrack: '1' }, { msDoNotTrack: '1' }, { globalPrivacyControl: true }]) {
    const app = browser({ saved, navigator });
    app.enable();
    app.copy('command-codex');
    assert.equal(app.calls.length, 0);
    assert.equal(app.elements['analytics-enable'].disabled, true);
  }
});

test('disable removes identity and cancels pending events; re-enable creates a fresh ID', () => {
  const app = browser({ fetch: () => new Promise(() => {}) });
  app.enable();
  const signal = app.calls[0][1].signal;
  app.disable();
  assert.equal(signal.aborted, true);
  assert.deepEqual(JSON.parse(app.storage.get(key)), { version: 1, enabled: false });
  app.copy('command-npm');
  assert.equal(app.calls.length, 1);
  const nextId = 'f861a692-a2de-410b-a7ce-d9556d9d114c';
  app.win.crypto.randomUUID = () => nextId;
  app.enable();
  assert.equal(JSON.parse(app.calls[1][1].body).distinct_id, `web-${nextId}`);
});

test('withdrawal in another tab cancels pending events and suppresses future sends', () => {
  const app = browser({ fetch: () => new Promise(() => {}) });
  app.enable();
  app.storage.clear();
  app.win.emit('storage', { key: null });
  app.copy('command-npm');
  assert.equal(app.calls.length, 1);
  assert.equal(app.calls[0][1].signal.aborted, true);
});

test('storage and transport failures do not escape or opt in implicitly', async () => {
  const blocked = browser({ storageError: true });
  assert.doesNotThrow(() => blocked.enable());
  assert.equal(blocked.calls.length, 0);
  for (const fetch of [() => { throw new Error('offline'); }, () => Promise.reject(new Error('offline'))]) {
    const app = browser({ fetch });
    assert.doesNotThrow(() => app.enable());
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(app.timers.size, 0);
  }
  const hanging = browser({ fetch: () => new Promise(() => {}) });
  hanging.enable();
  for (const timeout of hanging.timers.values()) timeout();
  assert.equal(hanging.calls[0][1].signal.aborted, true);
});
