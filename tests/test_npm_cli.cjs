const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const { main } = require('../bin/universal-qa-agent.cjs');

function invoke(args, overrides = {}) {
  const calls = [];
  const output = [];
  const errors = [];
  const status = main(args, {
    env: {},
    platform: 'linux',
    configFile: path.join(__dirname, 'fixtures', 'absent-cli-consent.json'),
    spawn: (...call) => { calls.push(call); return { status: 0 }; },
    out: line => output.push(line),
    error: line => errors.push(line),
    ...overrides,
  });
  return { status, calls, output, errors };
}

for (const agent of ['codex', 'claude', 'copilot']) {
  test(`installs only the explicit ${agent} skills through Python`, () => {
    const result = invoke(['install', '--agent', agent]);
    assert.equal(result.status, 0);
    assert.equal(result.calls.length, 1);
    const [python, args, options] = result.calls[0];
    assert.equal(python, 'python3');
    assert.equal(args[0], path.resolve(__dirname, '../scripts/install_agent_skills.py'));
    assert.deepEqual(args.slice(1), ['--agent', agent]);
    assert.equal(options.shell, false);
    assert.equal(options.stdio, 'inherit');
    assert.ok(result.output.some(line => line.includes('requirements-core.txt')));
    assert.ok(result.output.some(line => line.includes('UQA_PROFILES_DIR')));
  });
}

test('uses the Windows Python launcher with an explicit Python 3 argument', () => {
  const result = invoke(['install', '--agent', 'codex'], { platform: 'win32' });
  assert.equal(result.calls[0][0], 'py');
  assert.equal(result.calls[0][1][0], '-3');
  assert.equal(result.calls[0][1].at(-1), 'codex');
});

test('preserves an interpreter path containing spaces as one executable', () => {
  const env = { UQA_PYTHON: '/local/Python Environments/qa/bin/python', HOME: '/local/home' };
  const result = invoke(['install', '--agent', 'claude'], { env, platform: 'win32' });
  assert.equal(result.calls[0][0], env.UQA_PYTHON);
  assert.ok(result.calls[0][1][0].endsWith('install_agent_skills.py'));
  assert.equal(result.calls[0][2].env, env);
  assert.equal(result.calls[0][2].shell, false);
});

test('propagates installer refusal without printing success instructions', () => {
  const result = invoke(['install', '--agent', 'copilot'], { spawn: () => ({ status: 7 }) });
  assert.equal(result.status, 7);
  assert.deepEqual(result.output, []);
});

test('reports missing Python without an uncaught exception', () => {
  const result = invoke(['install', '--agent', 'codex'], {
    spawn: () => ({ error: Object.assign(new Error('not found'), { code: 'ENOENT' }) }),
  });
  assert.equal(result.status, 1);
  assert.ok(result.errors.join('\n').includes('UQA_PYTHON'));
  assert.deepEqual(result.output, []);
});

test('reports a failed process launch and a terminated installer', () => {
  for (const spawn of [() => { throw new Error('invalid executable'); }, () => ({ status: null, signal: 'SIGTERM' })]) {
    const result = invoke(['install', '--agent', 'codex'], { spawn });
    assert.equal(result.status, 1);
    assert.ok(result.errors.length > 0);
    assert.deepEqual(result.output, []);
  }
});

test('rejects unknown commands, missing agent, extra arguments, and shell payloads', () => {
  for (const args of [[], ['install'], ['install', '--agent', 'all'], ['install', '--agent', 'codex', '--force'],
    ['remove', '--agent', 'codex'], ['install', '--agent', 'codex;echo private']]) {
    const result = invoke(args);
    assert.equal(result.status, 2);
    assert.deepEqual(result.calls, []);
  }
});

test('refuses npx or npm exec installs without creating transient skill links', () => {
  const result = invoke(['install', '--agent', 'codex'], { env: { npm_command: 'exec' } });
  assert.equal(result.status, 2);
  assert.deepEqual(result.calls, []);
  assert.ok(result.errors.join('\n').includes('npm install -g'));
});

test('also refuses cached npx package paths without npm environment variables', () => {
  for (const root of ['/home/user/.npm/_npx/abc/node_modules/package', 'C:\\Users\\user\\npm-cache\\_npx\\abc\\node_modules\\package']) {
    const result = invoke(['install', '--agent', 'claude'], { root });
    assert.equal(result.status, 2);
    assert.deepEqual(result.calls, []);
  }
});

test('help and version do not launch Python, even through npx', () => {
  const help = invoke(['--help'], { env: { npm_command: 'exec' } });
  assert.equal(help.status, 0);
  assert.deepEqual(help.calls, []);
  assert.ok(help.output.join('\n').includes('--agent'));
  const version = invoke(['--version']);
  assert.equal(version.status, 0);
  assert.deepEqual(version.calls, []);
  assert.deepEqual(version.output, [require('../package.json').version]);
});
