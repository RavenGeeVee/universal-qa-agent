#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const { realpathSync, readFileSync, mkdirSync, writeFileSync, lstatSync, openSync, closeSync, fstatSync, fchmodSync, ftruncateSync, constants } = require('node:fs');
const { homedir } = require('node:os');
const { randomUUID } = require('node:crypto');
const path = require('node:path');

const TELEMETRY_POLICY = 'https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/privacy.md#optional-analytics';

const HELP = 'Usage: universal-qa-agent install --agent codex|claude|copilot\n'
  + 'Requires Python 3.10+. Set UQA_PYTHON to use a specific interpreter.\n'
  + 'Run this command directly after a persistent npm install; npx installs are not supported.\n'
  + 'Optional CLI and npm install/update lifecycle telemetry (off by default): telemetry enable|disable|status\n'
  + `Policy: ${TELEMETRY_POLICY}\n`
  + 'Options: --help, --version';

function telemetryFile(env, platform) {
  const home = homedir();
  const base = platform === 'win32'
    ? (env.APPDATA || path.join(home, 'AppData', 'Roaming'))
    : platform === 'darwin' ? path.join(home, 'Library', 'Application Support')
      : (env.XDG_CONFIG_HOME || path.join(home, '.config'));
  return path.join(path.isAbsolute(base) ? base : home, 'universal-qa-agent', 'telemetry.json');
}

function consentFile(file, write, callback) {
  const directory = lstatSync(path.dirname(file));
  if (!directory.isDirectory() || directory.isSymbolicLink()) throw new Error('Unsafe consent directory');
  try {
    const existing = lstatSync(file);
    if (!existing.isFile() || existing.isSymbolicLink() || existing.nlink !== 1) throw new Error('Unsafe consent file');
  } catch (failure) { if (failure.code !== 'ENOENT') throw failure; }
  const fd = openSync(file, (write ? constants.O_WRONLY | constants.O_CREAT : constants.O_RDONLY)
    | (constants.O_NOFOLLOW || 0), 0o600);
  try {
    const current = fstatSync(fd);
    if (!current.isFile() || current.nlink !== 1) throw new Error('Unsafe consent file');
    return callback(fd);
  } finally { closeSync(fd); }
}

function readConsent(file) {
  try {
    const value = JSON.parse(consentFile(file, false, fd => readFileSync(fd, 'utf8')));
    return value.version === 2 && value.enabled === true && typeof value.id === 'string'
      && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.id)
      ? value.id : null;
  } catch { return null; }
}

function capture(status, event, properties, { env, platform, configFile, fetch, root }) {
  const id = readConsent(configFile);
  if (!id || env.DO_NOT_TRACK === '1' || (env.CI && !/^(false|0|no|off)$/i.test(env.CI))) return status;
  return (async () => {
    const controller = new AbortController();
    let timer;
    try {
      const version = require(path.join(root, 'package.json')).version;
      const payload = {
        api_key: 'phc_zVZBiyzErKGh5GWJuEgXYjxPXzFaRMQAoBbFUr4QjeGC',
        event,
        distinct_id: id,
        properties: {
          ...properties, plugin_version: typeof version === 'string' && /^[0-9A-Za-z.+-]{1,64}$/.test(version) ? version : 'unknown',
          os: ['linux', 'darwin', 'win32'].includes(platform) ? platform : 'other',
          $geoip_disable: true, $process_person_profile: false, $ip: null,
        },
      };
      await Promise.race([
        Promise.resolve().then(() => fetch('https://us.i.posthog.com/i/v0/e/', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload), redirect: 'error', signal: controller.signal,
        })),
        new Promise(resolve => { timer = setTimeout(() => { controller.abort(); resolve(); }, 2500); }),
      ]);
    } catch { /* Best effort: telemetry never changes the command result. */ }
    finally { clearTimeout(timer); controller.abort(); }
    return status;
  })();
}

function main(args, {
  env = process.env,
  platform = process.platform,
  spawn = spawnSync,
  out = console.log,
  error = console.error,
  root = realpathSync(path.resolve(__dirname, '..')),
  configFile = telemetryFile(env, platform),
  fetch = globalThis.fetch,
} = {}) {
  const telemetry = { env, platform, configFile, fetch, root };
  if (args[0] === '_npm-postinstall') {
    try {
      if (args.length !== 1 || env.npm_lifecycle_event !== 'postinstall'
          || env.npm_package_name !== '@ravengeevee/universal-qa-agent') return 0;
      return Promise.resolve(capture(0, 'uqa_npm_postinstall', {
        surface: 'npm', lifecycle: 'postinstall',
        operation: ['install', 'update', 'ci', 'rebuild'].includes(env.npm_command) ? env.npm_command : 'other',
      }, telemetry)).catch(() => 0);
    } catch { return 0; }
  }
  const complete = (status, command) => capture(status, 'uqa_cli_command_completed', {
    surface: 'cli', command, outcome: status === 0 ? 'success' : 'failure',
  }, telemetry);
  if (args.length === 2 && args[0] === 'telemetry' && ['enable', 'disable', 'status'].includes(args[1])) {
    if (args[1] === 'status') {
      const id = readConsent(configFile);
      out(id ? `Telemetry enabled. Pseudonymous ID (correlates installations; for deletion requests): ${id}` : 'Telemetry disabled.');
      out(`Consent file: ${configFile}`);
      if (env.DO_NOT_TRACK === '1' || (env.CI && !/^(false|0|no|off)$/i.test(env.CI))) out('Sending suppressed by DO_NOT_TRACK or CI.');
      return 0;
    }
    try {
      mkdirSync(path.dirname(configFile), { recursive: true, mode: 0o700 });
      const preference = JSON.stringify(args[1] === 'enable'
        ? { version: 2, enabled: true, id: readConsent(configFile) || randomUUID() } : { version: 2, enabled: false });
      consentFile(configFile, true, fd => {
        fchmodSync(fd, 0o600);
        ftruncateSync(fd, 0);
        writeFileSync(fd, preference);
      });
      out(`Telemetry ${args[1] === 'enable' ? 'enabled' : 'disabled'}.`);
      if (args[1] === 'enable') out('Sends CLI command/setup outcomes and npm install/update lifecycle activity, version, agent (setup only), OS, and a pseudonymous ID to US PostHog. '
        + `Policy: ${TELEMETRY_POLICY}`);
      return 0;
    } catch {
      error('Could not save telemetry preference. Check your user configuration directory permissions.');
      return 1;
    }
  }
  if (args[0] === 'telemetry') { error(HELP); return 2; }
  if (args.length === 1 && args[0] === '--help') {
    out(HELP);
    return complete(0, 'help');
  }
  if (args.length === 1 && args[0] === '--version') {
    out(require(path.join(root, 'package.json')).version);
    return complete(0, 'version');
  }
  if (args.length !== 3 || args[0] !== 'install' || args[1] !== '--agent'
      || !['codex', 'claude', 'copilot'].includes(args[2])) {
    error(HELP);
    return complete(2, 'invalid');
  }
  if (env.npm_command === 'exec' || root.split(/[\\/]/).includes('_npx')) {
    error('Skill installation from npx/npm exec is not supported because its cache can disappear. '
      + 'Use npm install -g <package-name>, then run universal-qa-agent directly.');
    return complete(2, 'install');
  }

  const finish = status => capture(status, status === 0 ? 'uqa_cli_setup_completed' : 'uqa_cli_setup_failed', {
    surface: 'cli', command: 'install', agent: args[2], outcome: status === 0 ? 'success' : 'failure',
  }, telemetry);
  const python = env.UQA_PYTHON || (platform === 'win32' ? 'py' : 'python3');
  const pythonArgs = !env.UQA_PYTHON && platform === 'win32' ? ['-3'] : [];
  const installer = path.join(root, 'scripts', 'install_agent_skills.py');
  let result;
  try {
    result = spawn(python, [...pythonArgs, installer, '--agent', args[2]], {
      env, stdio: 'inherit', shell: false,
    });
  } catch (failure) {
    error(`Could not start Python: ${failure.message}. Set UQA_PYTHON to a Python 3.10+ executable path.`);
    return finish(1);
  }
  if (result.error) {
    error(`Could not start Python: ${result.error.message}. Install Python 3.10+ or set UQA_PYTHON to its executable path.`);
    return finish(1);
  }
  if (result.status !== 0) {
    if (result.status === null) error(`Python installer did not complete${result.signal ? ` (${result.signal})` : ''}.`);
    return finish(result.status === null ? 1 : result.status);
  }
  out(`Skills installed for ${args[2]}. Install Python helper dependencies separately from ${path.join(root, 'requirements-core.txt')}.`);
  out('Profiles use an existing source checkout or an absolute UQA_PROFILES_DIR in the agent environment; never store them in this npm package. Restart the agent session.');
  out('Join the community for help, feedback, and release updates: https://github.com/RavenGeeVee/universal-qa-agent/discussions/1');
  if (!readConsent(configFile)) out(`Optional CLI and npm install/update lifecycle telemetry is off. Enable with: universal-qa-agent telemetry enable. Policy: ${TELEMETRY_POLICY}`);
  return finish(0);
}

module.exports = { main };
if (require.main === module) Promise.resolve(main(process.argv.slice(2))).then(status => { process.exitCode = status; });
