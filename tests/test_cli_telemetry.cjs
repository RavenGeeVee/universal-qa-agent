const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync, mkdirSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { main } = require('../bin/universal-qa-agent.cjs');

test('telemetry consent, payload, suppression, rotation, and failures', async t => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'uqa-consent-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const configFile = path.join(home, 'telemetry.json');
  const requests = [];
  const output = [];
  const options = { env: {}, configFile, platform: 'linux', out: x => output.push(x), error: () => {},
    spawn: () => ({ status: 0 }), fetch: async (...args) => requests.push(args) };
  const install = overrides => main(['install', '--agent', 'codex'], { ...options, ...overrides });
  assert.equal(await install(), 0);
  assert.equal(requests.length, 0);
  assert.ok(output.some(x => x.includes('universal-qa-agent telemetry enable')));
  assert.equal(main(['telemetry', 'enable'], options), 0);
  assert.ok(output.some(x => x.includes('US PostHog') && x.includes('docs/privacy.md#optional-analytics')));
  const first = JSON.parse(readFileSync(configFile, 'utf8')).id;
  assert.equal(await install(), 0);
  const payload = JSON.parse(requests[0][1].body);
  assert.equal(payload.event, 'uqa_cli_setup_completed');
  assert.deepEqual(Object.keys(payload.properties).sort(), ['$geoip_disable', '$ip', '$process_person_profile', 'agent', 'command', 'os', 'outcome', 'plugin_version', 'surface'].sort());
  assert.equal(payload.distinct_id, first);
  assert.equal(requests[0][0], 'https://us.i.posthog.com/i/v0/e/');
  assert.equal(requests[0][1].redirect, 'error');
  assert.equal(requests[0][1].signal.aborted, true);
  assert.equal(payload.properties.$ip, null);
  assert.equal(payload.properties.$geoip_disable, true);
  assert.equal(payload.properties.$process_person_profile, false);
  assert.equal(await install({ spawn: () => ({ status: 7 }) }), 7);
  assert.equal(JSON.parse(requests.pop()[1].body).event, 'uqa_cli_setup_failed');
  for (const env of [{ CI: 'true' }, { CI: '1' }, { DO_NOT_TRACK: '1' }]) await install({ env });
  assert.equal(requests.length, 1);
  assert.equal(main(['telemetry', 'status'], options), 0);
  assert.ok(output.some(x => x.includes(first)));
  assert.ok(output.some(x => x.includes('Pseudonymous ID')));
  assert.equal(await install({ fetch: async () => { throw new Error('offline'); }, spawn: () => ({ status: 7 }) }), 7);
  const start = Date.now();
  assert.equal(await install({ fetch: () => new Promise(() => {}) }), 0);
  assert.ok(Date.now() - start < 2000);
  assert.equal(main(['telemetry', 'disable'], options), 0);
  assert.ok(!readFileSync(configFile, 'utf8').includes(first));
  await install();
  assert.equal(requests.length, 1);
  main(['telemetry', 'enable'], options);
  assert.notEqual(JSON.parse(readFileSync(configFile, 'utf8')).id, first);
  writeFileSync(configFile, '{broken');
  await install();
  assert.equal(requests.length, 1);
  assert.equal(main(['telemetry', 'enable'], { ...options, configFile: home }), 1);
});

test('consent file and app directory symlinks are refused', { skip: process.platform === 'win32' }, async t => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'uqa-links-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const target = path.join(home, 'target.json');
  const content = JSON.stringify({ version: 2, enabled: true, id: '12345678-1234-4234-8234-123456789abc' });
  writeFileSync(target, content);
  const link = path.join(home, 'link.json');
  symlinkSync(target, link);
  const directory = path.join(home, 'real');
  mkdirSync(directory);
  writeFileSync(path.join(directory, 'telemetry.json'), content);
  symlinkSync(directory, path.join(home, 'linked-directory'));
  for (const configFile of [link, path.join(home, 'linked-directory', 'telemetry.json')]) {
    const options = { env: {}, configFile, out: () => {}, error: () => {}, spawn: () => ({ status: 0 }),
      fetch: () => assert.fail('symlink consent must never send') };
    assert.equal(main(['telemetry', 'enable'], options), 1);
    assert.equal(main(['telemetry', 'disable'], options), 1);
    assert.equal(await main(['install', '--agent', 'codex'], options), 0);
  }
  assert.equal(readFileSync(target, 'utf8'), content);
  assert.equal(readFileSync(path.join(directory, 'telemetry.json'), 'utf8'), content);
});

test('v2 consent covers sanitized CLI commands and read-only npm postinstall', async t => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'uqa-v2-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const configFile = path.join(home, 'telemetry.json');
  const oldID = '12345678-1234-4234-8234-123456789abc';
  writeFileSync(configFile, JSON.stringify({ enabled: true, id: oldID }));
  const events = [];
  const options = { configFile, env: {}, out: () => {}, error: () => {},
    spawn: () => assert.fail('must not launch Python'),
    fetch: async (_, request) => { events.push(JSON.parse(request.body)); } };
  const run = (args, overrides) => main(args, { ...options, ...overrides });
  assert.equal(await run(['--help']), 0);
  const env = { npm_lifecycle_event: 'postinstall', npm_package_name: require('../package.json').name };
  const oldConsent = readFileSync(configFile, 'utf8');
  assert.equal(await run(['_npm-postinstall'], { env }), 0);
  assert.equal(readFileSync(configFile, 'utf8'), oldConsent);
  assert.equal(events.length, 0);
  assert.equal(run(['telemetry', 'enable']), 0);
  const consent = readFileSync(configFile, 'utf8');
  assert.equal(JSON.parse(consent).version, 2);
  assert.notEqual(JSON.parse(consent).id, oldID);
  for (const [args, command, status] of [[['--help'], 'help', 0], [['--version'], 'version', 0],
    [[], 'invalid', 2], [['SECRET-PATH'], 'invalid', 2], [['install', '--agent', 'SECRET'], 'invalid', 2]]) {
    assert.equal(await run(args), status);
    const payload = events.pop();
    assert.equal(payload.event, 'uqa_cli_command_completed');
    assert.equal(payload.properties.command, command);
    assert.ok(!JSON.stringify(payload).includes('SECRET'));
  }
  assert.equal(await run(['install', '--agent', 'codex'], { env: { npm_command: 'exec' } }), 2);
  assert.equal(events.pop().properties.command, 'install');
  for (const operation of ['install', 'update', 'ci', 'rebuild', 'SECRET']) {
    assert.equal(await run(['_npm-postinstall'], { env: { ...env, npm_command: operation } }), 0);
    const payload = events.pop();
    assert.equal(payload.event, 'uqa_npm_postinstall');
    assert.equal(payload.properties.surface, 'npm');
    assert.equal(payload.properties.operation, operation === 'SECRET' ? 'other' : operation);
    assert.equal(payload.properties.lifecycle, 'postinstall');
    assert.equal(payload.properties.outcome, undefined);
    assert.equal(payload.properties.command, undefined);
  }
  for (const args of [['telemetry', 'status'], ['telemetry', 'invalid'], ['_npm-postinstall', 'extra']]) await run(args, { env });
  for (const hookEnv of [{}, { ...env, npm_package_name: 'other' }, { ...env, CI: 'true' }, { ...env, DO_NOT_TRACK: '1' }]) {
    assert.equal(await run(['_npm-postinstall'], { env: hookEnv }), 0);
  }
  assert.equal(await run(['_npm-postinstall'], { env, root: path.join(home, 'missing-package') }), 0);
  assert.equal(events.length, 0);
  assert.equal(await run(['_npm-postinstall'], { env, fetch: async () => { throw new Error('offline'); } }), 0);
  assert.equal(await run(['_npm-postinstall'], { env, fetch: () => new Promise(() => {}) }), 0);
  assert.equal(readFileSync(configFile, 'utf8'), consent);
});
