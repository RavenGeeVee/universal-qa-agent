# Codex adapter

The portable plugin packages the five workflows in root [`skills/`](../../skills): `qa-onboard-repo`, `jira-test-generator`, `qa-address-pr-review`, `qa-migrate-framework`, and `qa-upgrade-dependencies`. Root `plugin.json` supplies package identity; `.agents/plugins/marketplace.json` registers marketplace `universal-qa-local` and points to `plugins/universal-qa-agent`. Claude Code and Copilot CLI use that same release through their compatible catalog and manifest metadata.

Skills resolve bundled helpers and schemas from their loaded file location. Persistent knowledge lives in the discovered source checkout's `repo-profiles` directory, with `UQA_PROFILES_DIR` or `--profiles-dir` as an absolute-path override. The plugin cache is not a profile store; default discovery needs a source checkout. Jira access and editing permissions depend on the active Codex session. No MCP server or separate LLM API is bundled.

See [installation and skill setup](../../docs/local-development.md). For standalone skills, run `python3 scripts/install_agent_skills.py --agent codex`. Avoid enabling duplicate standalone and plugin skills in Codex.

The skills-only plugin does not itself enforce scoped tool approvals. Report the host gate as unavailable unless the active Codex sandbox/permission configuration blocks writes and command execution pending approval. Otherwise, pause before each scoped action for direct user approval and disclose the instruction-level limitation.

See the [installation and usage guide](../../README.md#codex-plugin-installation) for prerequisites and agent-specific steps, and [environment setup](../../docs/local-development.md) for Python, Windows, and shared profiles.

For post-push review feedback, select `qa-address-pr-review` and provide the PR URL and Jira key. Personal skills use `$qa-address-pr-review <PR URL>`. See [PR review setup and prompts](../../docs/pr-review.md), including availability before the next npm release.

For framework migration, select `qa-migrate-framework` or use `$qa-migrate-framework` for personal skills. Supply the source, an unused destination path, and explicit target requirements. Source suites can be UI or backend API/service, integration, contract, and other tests; preserve their test boundary and select target tooling accordingly. See [framework migration](../../docs/framework-migration.md) for scope, approvals, and availability.

For dependency maintenance, select `qa-upgrade-dependencies` or use `$qa-upgrade-dependencies` for personal skills. Request an on-demand assessment, review exact versions/API impact/commands, and obtain repository-author or authorized-maintainer approval before upgrades. See [dependency upgrades](../../docs/dependency-upgrades.md).
