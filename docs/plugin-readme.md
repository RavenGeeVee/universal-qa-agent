# Universal QA Agent

Build and maintain reviewable tests that follow your automation repository's conventions. This MIT-licensed plugin provides five shared skills for Codex, Claude Code, and supported Copilot clients:

- `qa-onboard-repo`: inspect a repository and draft a profile of its framework, conventions, and reusable patterns for approval.
- `jira-test-generator`: map a Jira issue to scenarios and coverage gaps, then implement the plan you approve. Use a verified project test-case template when available; otherwise use the bundled CSV template.
- `qa-address-pr-review`: assess feedback on a supplied PR against Jira and the approved profile, implement approved fixes, and draft replies.
- `qa-migrate-framework`: assess source-to-target test framework compatibility for UI, backend API/service, integration, contract, and other suites, then migrate approved scenarios into a separate repository with behavior mappings and execution evidence. BDD is optional.
- `qa-upgrade-dependencies`: check newer dependency releases, assess compatibility and affected deprecated APIs, then update selected versions and framework code after author approval.

## Requirements and setup

Run this plugin locally with Git, Python 3.10+, and access to your automation repository. Install `requirements-core.txt` into a dedicated Python environment and tell the agent the absolute path to that environment's interpreter. Installing the plugin does not install Python dependencies or connect Jira. Use your host's Jira integration, or supply the issue description and acceptance criteria yourself.

After installation, ask the agent to locate this plugin's `requirements-core.txt` and show the exact dependency-installation command for approval. For example, create an environment with `python3 -m venv ~/.venvs/universal-qa-agent`, then install using that environment's Python and the absolute path to the bundled requirements file. On Windows, create the environment with `py -3 -m venv` and use its `Scripts/python.exe`.

For profile storage, keep a source checkout of [the repository](https://github.com/RavenGeeVee/universal-qa-agent) in a stable local location; its Git-ignored `repo-profiles/` is discovered automatically. Alternatively, choose a private absolute directory and supply `--profiles-dir` on every helper call, or set `UQA_PROFILES_DIR` in the agent process environment. Tell the agent your chosen store before onboarding. Plugin caches are not persistent profile stores. Do not commit profiles or credentials.

## Install

All five skills are available in version 0.1.9 and later; see the [upgrade setup guide](https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/dependency-upgrades.md#availability-and-setup). Release 0.1.10 adds consent-controlled website and CLI/npm telemetry plus community links. Python helpers stay local and do not initialize analytics SDKs.

For npm personal skills, install the published [@ravengeevee/universal-qa-agent](https://www.npmjs.com/package/@ravengeevee/universal-qa-agent) package using Node.js 22+ and npm:

```sh
npm install -g @ravengeevee/universal-qa-agent
universal-qa-agent install --agent codex
```

Choose `claude` or `copilot` instead, or repeat setup for another host. npm downloads the package; only the explicit setup command creates personal skill links through the bundled Python 3.10+ installer. Set `UQA_PYTHON` to an absolute environment interpreter if needed. Python dependencies remain a separate step, and the coding agent must use that prepared interpreter too. There is no automatic setup hook or Jira configuration.

Keep the global package installed while using its skills; transient `npx`/`npm exec` setup is rejected. Use a discoverable source checkout for profile storage, or provide an absolute `UQA_PROFILES_DIR` to each agent process / `--profiles-dir` to each helper call. Keep profiles outside npm-managed files. The CLI does not persist these settings into other processes. See [complete npm setup](https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/local-development.md#npm-personal-skills) for dependency and Windows commands.

For Codex, register the marketplace:

```sh
codex plugin marketplace add RavenGeeVee/universal-qa-agent
```

Restart the ChatGPT desktop app, select **Universal QA Local** in **Plugins Directory**, and install **universal-qa-agent**. For a public directory installation, use the approved listing when available.

For Claude Code:

```sh
claude plugin marketplace add RavenGeeVee/universal-qa-agent
claude plugin install universal-qa-agent@universal-qa-local
```

For Copilot CLI:

```sh
copilot plugin marketplace add RavenGeeVee/universal-qa-agent
copilot plugin install universal-qa-agent@universal-qa-local
```

Start a fresh session in the target repository. Choose one installation method per host to avoid duplicate skills. See the [full installation guide](https://github.com/RavenGeeVee/universal-qa-agent#choose-your-installation) for personal skills in supported local editors.

## First use

In Codex, select `qa-onboard-repo` from the plugin's skill picker, or use `$qa-onboard-repo` for personal skills. In Claude Code, run `/universal-qa-agent:qa-onboard-repo` for the native plugin or `/qa-onboard-repo` for npm/personal skills. In Copilot, request the skill by name. Ask:

```text
Onboard this repository. Show the profile, evidence, reusable patterns,
and unresolved questions for approval. Do not run builds or tests.
```

After approving the profile, select `jira-test-generator` in Codex (or `$jira-test-generator QA-123` for personal skills), run `/universal-qa-agent:jira-test-generator QA-123` in Claude Code (or `/jira-test-generator QA-123` for npm/personal skills), or request it by name in Copilot:

```text
Analyze QA-123 using the approved repository profile. Show requirements,
scenarios, coverage gaps, and the proposed implementation plan.
Wait for approval before editing code or running verification commands.
```

After pushing the approved implementation and opening a PR, use `qa-address-pr-review` with the PR URL and Jira key. In Codex, select the skill or use `$qa-address-pr-review <PR URL>` for personal skills; in Claude Code, use `/universal-qa-agent:qa-address-pr-review <PR URL>` or `/qa-address-pr-review <PR URL>` for personal skills; in Copilot, request it by name. Review one complete plan covering fixes, exact verification commands and working directories, commit, push, replies, and resolution of satisfied threads. Once approved, the skill completes those stages without asking again for the same scope. Failed required checks or unavailable permissions leave dependent stages pending.

For migration, invoke `qa-migrate-framework` with a source repository, unused destination path, and explicit target stack. Personal skills use `$qa-migrate-framework` in Codex or `/qa-migrate-framework` in Claude Code; the native Claude plugin uses `/universal-qa-agent:qa-migrate-framework`. Copilot users request it by name. Review compatibility, destination design, pilot, and exact commands before execution. Backend migrations preserve contracts, auth boundaries, data effects, dependency behavior, and cleanup; API-only suites do not require browser tooling. The source remains read-only; the new repository has its own identity and profile approval. Keep Markdown/CSV progress records private and ignored by default. See the [framework migration guide](https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/framework-migration.md).

For dependency maintenance, invoke `qa-upgrade-dependencies` (`$qa-upgrade-dependencies` in Codex personal skills, `/universal-qa-agent:qa-upgrade-dependencies` in native Claude Code, `/qa-upgrade-dependencies` in personal Claude skills, or by name in Copilot). Review newer-versus-compatible versions, release-note evidence, affected APIs/files, and exact commands before author approval. The skill then updates approved dependency/code/configuration/lockfile scope and reports actual checks. It runs on demand, with no background updates. See the [dependency upgrade guide](https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/dependency-upgrades.md).

The skills ask for approval before implementation and exact verification commands, honoring clear existing authorization for the same scope. Commit, push, reply, thread resolution, and Jira updates require explicit authorization. Enforcement depends on your host's tools and permissions. The helper checks repository identity and content-bound profile approval; it does not run an autonomous service. Private profile drafts, accepted knowledge, feedback, generated plans, test-case documents, and target code are described in the [artifact guide](https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/artifacts.md).

## Support and data handling

Website analytics and npm-package telemetry are separate opt-ins, off by default. The CLI supports `universal-qa-agent telemetry enable|disable|status`; consent covers CLI command outcomes and npm postinstall activity when lifecycle scripts run. Fixed fields include a random installation ID, version, OS family, command/operation, selected agent for setup, and outcome where known. Consent must cover this scope; setup-only preferences are insufficient. `DO_NOT_TRACK=1` and CI suppress sending. Telemetry controls stay local. First installs before consent, disabled scripts, registry queries, and npm uninstall are not observed. Native plugin installation and skill invocations do not emit these events. Read the [analytics policy and controls](https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/privacy.md#optional-analytics) before enabling.

[Join the community](https://github.com/RavenGeeVee/universal-qa-agent/discussions/1) to introduce yourself, ask questions, suggest improvements, and share how you use the skills. Follow [Announcements](https://github.com/RavenGeeVee/universal-qa-agent/discussions/categories/announcements) for release updates.

Report a sanitized issue through [GitHub Issues](https://github.com/RavenGeeVee/universal-qa-agent/issues). Keep repository names, paths, tickets, credentials, and private test data out of public reports. Read the [data-handling notice](https://github.com/RavenGeeVee/universal-qa-agent/blob/main/docs/privacy.md). Your chosen agent and connected services process the context you provide under their own policies.

Project documentation and updates: [RavenGeeVee/universal-qa-agent](https://github.com/RavenGeeVee/universal-qa-agent). License: [MIT](LICENSE).
