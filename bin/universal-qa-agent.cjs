#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const { realpathSync } = require('node:fs');
const path = require('node:path');

const HELP = 'Usage: universal-qa-agent install --agent codex|claude|copilot\n'
  + 'Requires Python 3.10+. Set UQA_PYTHON to use a specific interpreter.\n'
  + 'Run this command directly after a persistent npm install; npx installs are not supported.\n'
  + 'Options: --help, --version';

function main(args, {
  env = process.env,
  platform = process.platform,
  spawn = spawnSync,
  out = console.log,
  error = console.error,
  root = realpathSync(path.resolve(__dirname, '..')),
} = {}) {
  if (args.length === 1 && args[0] === '--help') {
    out(HELP);
    return 0;
  }
  if (args.length === 1 && args[0] === '--version') {
    out(require(path.join(root, 'package.json')).version);
    return 0;
  }
  if (args.length !== 3 || args[0] !== 'install' || args[1] !== '--agent'
      || !['codex', 'claude', 'copilot'].includes(args[2])) {
    error(HELP);
    return 2;
  }
  if (env.npm_command === 'exec' || root.split(/[\\/]/).includes('_npx')) {
    error('Skill installation from npx/npm exec is not supported because its cache can disappear. '
      + 'Use npm install -g <package-name>, then run universal-qa-agent directly.');
    return 2;
  }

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
    return 1;
  }
  if (result.error) {
    error(`Could not start Python: ${result.error.message}. Install Python 3.10+ or set UQA_PYTHON to its executable path.`);
    return 1;
  }
  if (result.status !== 0) {
    if (result.status === null) error(`Python installer did not complete${result.signal ? ` (${result.signal})` : ''}.`);
    return result.status === null ? 1 : result.status;
  }
  out(`Skills installed for ${args[2]}. Install Python helper dependencies separately from ${path.join(root, 'requirements-core.txt')}.`);
  out('Profiles use an existing source checkout or an absolute UQA_PROFILES_DIR in the agent environment; never store them in this npm package. Restart the agent session.');
  return 0;
}

module.exports = { main };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
