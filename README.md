# Universal QA Agent

[Join the community](https://github.com/RavenGeeVee/universal-qa-agent/discussions/1) · Ask questions, share your setup, suggest improvements, and follow release announcements.

Build and maintain automated tests that follow your repository's existing conventions. Universal QA Agent works with **Codex**, **Claude Code**, and **GitHub Copilot** using five shared workflows:

- **qa-onboard-repo** inspects an automation repository and creates an evidence-backed profile of its framework, structure, conventions, and reusable patterns.
- **jira-test-generator** analyzes a Jira issue, maps requirements to scenarios, identifies coverage gaps, and implements the changes you approve.
- **qa-address-pr-review** reviews feedback on a supplied PR against Jira and the approved repository profile, proposes focused fixes, and drafts reviewer replies.
- **qa-migrate-framework** assesses UI, backend API/service, integration, contract, and other test frameworks against your chosen target stack, plans a separate destination repository, and migrates approved scenarios with resumable evidence of what was verified or blocked.
- **qa-upgrade-dependencies** checks for newer dependency versions, maps compatibility and deprecated API changes, and adapts the framework after its author approves the upgrade plan.

Each coding agent supplies its own model and tools. The local Python helper handles repository identity, profile approval, and artifact validation. Jira access comes from the connection available in your agent session, or from issue content you provide.

## Choose your installation

| Agent | Installation | Where it is available |
| --- | --- | --- |
| Codex plugin | Register the GitHub marketplace, then install through the desktop Plugins Directory | Local Codex sessions where the plugin is enabled |
| Codex standalone skills | `python3 scripts/install_agent_skills.py --agent codex` | Personal skills under `~/.agents/skills` |
| Claude Code plugin | `claude plugin install universal-qa-agent@universal-qa-local` after marketplace registration | Claude Code sessions where the plugin is enabled |
| GitHub Copilot CLI plugin | `copilot plugin install universal-qa-agent@universal-qa-local` after marketplace registration | Copilot CLI sessions where the plugin is enabled |
| Claude Code standalone skills | `python3 scripts/install_agent_skills.py --agent claude` | Personal skills under `~/.claude/skills` |
| GitHub Copilot personal skills | `python3 scripts/install_agent_skills.py --agent copilot` | Local Copilot clients supporting personal skills under `~/.copilot/skills` |
| npm personal skills | Install the npm package globally, then run `universal-qa-agent install --agent <agent>` | Personal skills for the selected Codex, Claude Code, or Copilot host |

Install once per machine and use the workflows across your automation repositories. Choose one installation method per host to avoid duplicate skills. All three native plugin installations use the same release at `plugins/universal-qa-agent`; host manifests provide compatibility while root `skills/` supplies the shared workflows. Personal links require keeping their source checkout or global npm package available. Profile discovery uses a local source checkout even for installed packages, unless you select a store explicitly. Local installation does not provision cloud agent environments or enable plugins in every Copilot client.

All five skills, including dependency upgrades, are available in version 0.1.9 and later. Release 0.1.10 adds consent-controlled website and CLI/npm telemetry plus community links. Python helpers stay local and do not initialize analytics SDKs.

## npm installation

Install the published [npm package](https://www.npmjs.com/package/@ravengeevee/universal-qa-agent) globally with Node.js 22 or newer and npm, then select one agent:

```sh
npm install -g @ravengeevee/universal-qa-agent
universal-qa-agent install --agent codex
```

For a locally built release, an approved `npm pack --ignore-scripts` produces a tarball you can install with `npm install -g ./ravengeevee-universal-qa-agent-0.1.10.tgz`, then use the same explicit setup command. Global installation changes command links; setup changes the selected host's skill links. Use an approved environment for installation testing. See the [local tarball route](docs/local-development.md#npm-personal-skills).

Use `--agent claude` or `--agent copilot` instead, or repeat the setup command for another host. This creates personal skill links through the same Python installer used by a source checkout. npm installation alone does not configure an agent. Its optional telemetry `postinstall` hook only reads existing consent; agent setup remains an explicit command. The CLI requires Python 3.10+ and accepts an absolute interpreter path through `UQA_PYTHON`.

Install PyYAML and jsonschema separately in a dedicated environment, and make that interpreter available to the agent. Keep an existing source checkout for profile discovery, or set an absolute `UQA_PROFILES_DIR` in each agent process when using npm without a checkout. Profiles must stay outside the npm package and caches. The CLI does not persist environment variables into other processes. See [npm setup and Python commands](docs/local-development.md#npm-personal-skills).

Use the persistent global install rather than `npx` or `npm exec`; transient-cache skill installation is rejected. In a fresh target-repository session, invoke the personal skills as `$qa-onboard-repo` in Codex, `/qa-onboard-repo` in Claude Code, or by name in Copilot. After profile approval, use `jira-test-generator` the same way. Choose either personal skills or a native plugin per host.

## Optional analytics

CLI and npm package lifecycle telemetry are off by default. To share limited command and installation metrics with PostHog US Cloud, review the [analytics policy](docs/privacy.md#optional-analytics), then use:

```sh
universal-qa-agent telemetry enable
universal-qa-agent telemetry status
universal-qa-agent telemetry disable
```

These are separate controls: enable opts in, status inspects local preferences, and disable removes the installation ID and stops future collection. Events cover CLI setup, help/version requests, and invalid-command outcomes, plus npm postinstall activity when lifecycle scripts run. Fields are limited to a random installation ID, plugin version, OS family, fixed command/operation names, outcome where known, and selected agent for setup. Consent must explicitly cover both scopes; setup-only preferences do not authorize this collection. `DO_NOT_TRACK=1` and CI suppress sending. Telemetry control commands stay local. No repository content, arguments, or raw errors are sent; skill invocations and direct Python helpers are not tracked. First installs before consent, operations with scripts disabled, npm registry queries, and uninstall activity are not observed; postinstall is not proof the entire npm operation succeeded. Website analytics requires its own consent in the site's **Optional analytics** section. Analytics does not subscribe you to community notifications or identify downloaders.

## Prerequisites and Python setup

Install Git, Python **3.10 or newer**, and the coding agent you want to use. Your agent needs access to the target repository, the profile store, and the Python helper. For ticket retrieval, connect Jira through the agent's supported integration; otherwise provide the issue description and acceptance criteria.

For source-checkout installation or default profile discovery, clone the project into a stable directory. npm users selecting an explicit profile store can use the bundled requirements as described in the [npm guide](docs/local-development.md#npm-personal-skills) instead of cloning:

```sh
git clone https://github.com/RavenGeeVee/universal-qa-agent.git
cd universal-qa-agent
```

On macOS/Linux, create a dedicated Python environment and install the helper dependencies:

```sh
python3 -m venv ~/.venvs/universal-qa-agent
source ~/.venvs/universal-qa-agent/bin/activate
python3 -m pip install -r requirements-core.txt
```

On Windows PowerShell:

```powershell
py -3 -m venv "$HOME\.venvs\universal-qa-agent"
& "$HOME\.venvs\universal-qa-agent\Scripts\python.exe" -m pip install -r requirements-core.txt
```

The dependencies are PyYAML and jsonschema. Use this environment's Python when the agent runs the helper. A desktop app or an already-open editor may not inherit your terminal environment: tell the agent the full interpreter path if necessary. See [Python environment setup](docs/local-development.md#python-environment) for commands and examples.

Commands below use standard tool names; RTK users can prefix supported commands with `rtk`.

## Codex plugin installation

Register the repository marketplace:

```sh
codex plugin marketplace add RavenGeeVee/universal-qa-agent
```

Restart the ChatGPT desktop app, open **Plugins Directory**, select **Universal QA Local**, and install **universal-qa-agent**. The marketplace identifier is `universal-qa-local`. Registration makes the catalog discoverable; installation enables the plugin. This uses the [Codex marketplace workflow](https://developers.openai.com/plugins/build/plugins#add-a-marketplace-from-the-cli).

Open a target automation repository in a fresh Codex conversation. Select the plugin's `qa-onboard-repo` skill using the name displayed in the skill picker; plugin skills can have a namespace. Ask:

```text
Use Universal QA Agent to onboard this repository.
Show the profile, evidence, reusable patterns, and any questions for review.
Do not run builds or tests.
```

After reviewing and approving the profile, select `jira-test-generator` and supply a Jira key:

```text
Use Universal QA Agent to analyze QA-123 for this repository.
Show requirements, scenarios, existing coverage, and the proposed change plan.
Wait for my approval before editing code or running verification commands.
```

The plugin includes its helper, schemas, template, and `requirements-core.txt`. The Python environment prepared above supplies the same helper dependencies; installing the plugin itself does not install Python packages.

## Codex standalone skill installation

From the Universal QA Agent checkout:

```sh
python3 scripts/install_agent_skills.py --agent codex
```

Open Codex in your target repository, start a fresh conversation, and invoke:

```text
$qa-onboard-repo
```

After profile approval:

```text
$jira-test-generator QA-123
```

Use the prepared Python interpreter for helper commands. On Windows, invoke the installer with the environment's `python.exe` as shown in the [detailed guide](docs/local-development.md#windows-installation).

## Claude Code installation

Register the marketplace and install the plugin:

```sh
claude plugin marketplace add RavenGeeVee/universal-qa-agent
claude plugin install universal-qa-agent@universal-qa-local
```

Open your target repository in Claude Code and start a fresh session. Invoke:

```text
/universal-qa-agent:qa-onboard-repo
```

Review and approve the profile, then invoke:

```text
/universal-qa-agent:jira-test-generator QA-123
```

This uses Claude Code's [plugin marketplace installation](https://code.claude.com/docs/en/plugin-marketplaces). Jira and repository permissions come from the active Claude Code session.

For standalone personal skills instead, run `python3 scripts/install_agent_skills.py --agent claude` from this checkout. These links live in `~/.claude/skills`; invoke `/qa-onboard-repo` and `/jira-test-generator QA-123` without the plugin namespace. Keep the source checkout available.

## GitHub Copilot installation

For Copilot CLI, register the marketplace and install the plugin:

```sh
copilot plugin marketplace add RavenGeeVee/universal-qa-agent
copilot plugin install universal-qa-agent@universal-qa-local
```

Open the target repository in Copilot CLI and start a new agent conversation. Ask:

```text
Use the qa-onboard-repo skill to inspect this automation repository
and prepare its profile for review. Do not run builds or tests.
```

After approval, ask:

```text
Use the jira-test-generator skill for QA-123.
Prepare scenarios and an automation plan using the approved repository profile.
Wait for my approval before changing files or running verification commands.
```

Copilot selects skills from their names and descriptions. These commands use the [Copilot CLI plugin system](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference); they do not install a VS Code extension or configure cloud agents. Availability depends on the client version and organization settings.

For a local client supporting personal Agent Skills, including supported VS Code agent sessions, run `python3 scripts/install_agent_skills.py --agent copilot` from this checkout. The installer links the shared skills into `~/.copilot/skills`. Keep the checkout available, restart the client, and use the same prompts above. This is also an alternative to native installation in Copilot CLI.

To install both Claude Code and Copilot skills together, run the installer without `--agent`:

```sh
python3 scripts/install_agent_skills.py
```

## How the workflow runs

```text
Target repository → onboarding → profile review and approval
                                           ↓
Jira issue → requirement analysis → scenarios → coverage comparison
                                           ↓
                              change plan → your approval
                                           ↓
                              generated changes → approved verification
                                           ↓
                              authorized push → PR review feedback
                                           ↓
                              approved review round → fixes → verification → commit/push → replies/resolution
```

Onboarding inspects the target without editing its code. The profile records the framework, source layout, reusable patterns, evidence, and knowledge gaps. The helper validates its schema and binds approval to the exact profile, conventions, and patterns contents.

For Jira work, the agent connects each scenario to its requirements, compares it with existing automation, and proposes reuse, extension, creation, or a blocked decision. You review target paths, assumptions, and command scopes before implementation. The final report includes traceability, changed files, actual verification results, and unresolved gaps.

After an authorized push and PR creation, invoke `qa-address-pr-review` with the PR URL. It checks review comments against the current PR revision, Jira requirements, and the approved profile; presents a disposition for each comment; and presents a complete review-round plan. One approval covers its fixes, exact verification commands, commit, push, posted replies, and resolution of satisfied threads, without repeated confirmation. Failed checks or unavailable permissions leave dependent stages pending. See [PR review workflow and prompts](docs/pr-review.md).

For a framework migration, invoke `qa-migrate-framework` with a source repository, an unused destination path, and explicit target requirements. It assesses compatibility before promising scope, keeps the source unchanged, and presents the destination design, scenario mappings, pilot, and exact commands for approval. After approval it scaffolds a separate local repository, onboards that destination, verifies representative scenarios, and continues approved batches with durable progress records. For backend tests, preserve API contracts, authentication, data/transaction effects, service dependencies, and cleanup as well as assertions. For example, REST Assured/Java tests to pytest/Python service tests is a possible migration, just as Java/Selenium to Playwright is a UI example; neither is a fixed route. BDD is optional and its runner/integration must be selected explicitly. See [framework migration](docs/framework-migration.md).

For dependency maintenance, invoke `qa-upgrade-dependencies` to compare the framework's declared/resolved versions with trusted registry and release information. It distinguishes newer releases from compatible upgrade candidates, maps deprecated or removed APIs to actual usages, and presents exact versions, affected files, and commands for the repository author or authorized maintainer to approve. After approval it updates the selected dependencies, lockfiles, and framework code, then runs only approved checks. Discovery is on demand; installation does not enable background updates. See [dependency upgrades](docs/dependency-upgrades.md).

The agent requests approval for profile acceptance, target edits, exact verification commands, and knowledge updates. Clear, current authorization is honored without repeated approval requests. Committing, pushing, replying, resolving review threads, and updating Jira need explicit authorization for those actions. Tool-level enforcement depends on the host's permission configuration; conversational approval alone is not a technical gate.

## Artifacts to expect

| Skill/phase | Output | Document types | Where it goes |
| --- | --- | --- | --- |
| `qa-onboard-repo` | Repository profile, conventions, reusable patterns, and approval record | `profile.yaml` (YAML), `conventions.md` and `patterns.md` (Markdown), `.profile-approved` (JSON content in a hidden extensionless file) | Agent checkout's `repo-profiles/<repository-name>/`, or the explicitly selected store. Target code stays unchanged. |
| `jira-test-generator` test cases | Scenarios and requirement links in the project's established test-case template | Verified project format from repository evidence or authorized Jira/Zephyr reads; generic CSV fallback | Format, template source, and save location are proposed for review. No permanent report directory is prescribed. |
| `jira-test-generator` analysis and planning | Requirement analysis, coverage decisions, and automation plan | Structured JSON contracts with conversation text/tables for review | No permanent filename or report directory is prescribed. |
| `qa-address-pr-review` | Comment dispositions, focused fix plan, verification status, and reviewer reply drafts | Conversation text/tables; optional Markdown report at an agreed path | Conversation by default; approved fixes go in the target repository. One complete-plan approval covers fixes, exact verification, commit, push, replies, and resolution of satisfied threads. |
| `qa-migrate-framework` | Destination framework, migration plan, scenario/assertion mappings, execution evidence, and handover | Target-native files; Markdown plan/log and CSV scenario ledger | Approved new destination repository; private progress documents default to its Git-ignored `migration/` directory. Source and destination profiles remain separate. |
| `qa-upgrade-dependencies` | Dependency/version assessment, compatibility and API impact plan, approved adaptations, and actual verification results | Conversation text/tables; optional Markdown report; repository-native source/configuration/lockfiles | Conversation by default; a saved report needs an agreed path. Changes stay within the approved framework scope. |
| Approved implementation | New or extended tests and required supporting code/data | Target-native source/data formats, such as Java, Kotlin, TypeScript, Python, Gherkin, JSON, or YAML | Approved locations in the target automation repository. |
| Approved verification | Validation output and any framework-generated results | Helper JSON output; framework-dependent HTML/XML/JSON reports, logs, images, or traces | Command output and the framework's configured output locations; only when execution occurs and produces them. |
| Final report and knowledge learning | Traceability, changes, outcomes, gaps, and any proposed knowledge update | Conversation text/tables; JSON knowledge proposals when needed | Conversation by default; accepted profile changes require separate approval. |

Test cases follow an explicit user template first, then a verified project template. If neither is available, the skill uses the bundled [generic CSV template](skills/jira-test-generator/assets/test-case-template.csv). Internal JSON supports validation and traceability; it does not dictate the user-facing case document. Jira planning artifacts are not automatically retained as a per-ticket document bundle. Request the files, formats, and storage location if you need a lasting report. See [Skill artifacts and expected outputs](docs/artifacts.md) for exact file types, example layouts, approval timing, and storage behavior.

## Use across repositories and agents

Open each target repository in your chosen agent and onboard it. The helper locates the Universal QA Agent source checkout and stores profiles in its `repo-profiles` directory:

```text
<discovered-universal-qa-agent-checkout>/repo-profiles/<repository-name>/
```

New profile folders use the target repository's directory name. Existing profiles are matched by the identity recorded inside `profile.yaml`, so descriptive custom folder names are also supported.

Identity uses a normalized Git remote and target subpath, or a canonical filesystem path when no usable remote exists. Its SHA-256 key stays inside the profile and approval record, rather than in the folder name. Monorepo subprojects have separate scopes. Agents on the same machine can use the same approved profile when they resolve the same identity and profile store.

Folder names are labels, not proof of identity. A folder-only rename preserves approval because the approved files are unchanged. Multiple folders claiming the same identity are ambiguous. If an unrelated profile already occupies the target name, the helper stops without overwriting it; give the existing folder a descriptive name or choose another profile store before continuing.

An explicit `--profiles-dir` takes precedence over `UQA_PROFILES_DIR`. Without an override, discovery checks the running source checkout, resolved personal skill links, then searches the user home directory for a source folder named `universal-qa-agent`. Plugin caches and release copies are excluded. Missing or ambiguous checkouts produce an actionable error rather than choosing an unrelated location.

Profiles are private local files ignored by Git; packaging includes only the empty template. Shared documentation and examples use generic placeholders; actual onboarded repository names, private paths, and identifying details belong in local profile files. Existing profiles are not moved automatically. Keep the source checkout or set an absolute profile-store override available to each agent process. For discovery details, remote selection, and helper commands, see [the setup guide](docs/local-development.md#shared-profiles-across-agents).

## Feedback and shared improvements

Tell the active agent what worked or what should change, and ask it to draft feedback. The skills use the [feedback workflow](docs/feedback.md) and [reusable template](skills/jira-test-generator/assets/feedback-template.md) to separate repository-specific findings from potential shared improvements.

Feedback stays local by default. You review any saved note or sanitized issue/PR before it is submitted. The repository provides a **Skill feedback** issue template; maintainers review accepted changes and release a new plugin version. Actual repository names, private paths, ticket details, and conversations are not collected or published automatically.

## Updates

For the Codex GitHub marketplace:

```sh
codex plugin marketplace upgrade universal-qa-local
```

Refresh the installed plugin through the desktop interface and start a new conversation.

For Claude Code, refresh the marketplace, then update the installed plugin through Claude Code's plugin manager:

```sh
claude plugin marketplace update universal-qa-local
```

For Copilot CLI:

```sh
copilot plugin marketplace update universal-qa-local
copilot plugin update universal-qa-agent
```

Start a fresh host session after updating. For personal skill links, update the source checkout and restart the agent session:

```sh
git pull --ff-only
python3 -m pip install -r requirements-core.txt
```

Rerun the install command when new skills are added or the checkout location changes. The installer refuses unrelated occupied skill paths and supports Windows junctions when symbolic links are unavailable.

For npm personal skills, update the global package and rerun setup for each selected host:

```sh
npm install -g @ravengeevee/universal-qa-agent@latest
universal-qa-agent install --agent codex
```

Restart the agent afterward. Updates do not install Python dependencies or move private profiles; preserve the source checkout or explicit profile store.

## Project structure

| Location | Purpose |
| --- | --- |
| `skills/` | Shared onboarding, Jira automation, PR review, framework migration, and dependency maintenance workflows |
| `scripts/qa_agent.py` | Identity-scoped profiles, local schema/cross-artifact validation, and content-bound approval |
| `scripts/install_agent_skills.py` | Personal skill installation for each supported agent |
| `package.json` and `bin/universal-qa-agent.cjs` | npm package metadata and explicit personal-skill setup command |
| `schemas/` | Profile, requirement analysis, test case, plan, knowledge proposal, and validation result contracts |
| `repo-profiles/template/` | Empty repository profile template |
| `plugins/universal-qa-agent/` | Shared release package for Codex, Claude Code, and Copilot CLI |
| `plugin.json` | Portable plugin identity and version |
| `.agents/plugins/marketplace.json` | Codex marketplace catalog referencing the release package |
| `.claude-plugin/` | Claude Code manifest and shared Claude Code/Copilot CLI marketplace catalog |
| `agent-adapters/` | Host-specific setup and capability boundaries |
| `core/` | Portable workflow and contract design |
| `tests/` | Helper, installation, packaging, and release consistency tests |

The coding agent performs analysis, scenario design, and code editing; deterministic checks run in the Python helper. Contributors edit the root sources and refresh the release package before publishing. Packaging and repository verification follow the exact-command approval policy; see [release maintenance](docs/local-development.md#release-maintenance).

## Community

Start with the [welcome discussion](https://github.com/RavenGeeVee/universal-qa-agent/discussions/1) and tell us which agent, stack, and workflow you use. Browse [Q&A](https://github.com/RavenGeeVee/universal-qa-agent/discussions/categories/q-a) for help, suggest improvements in [Ideas](https://github.com/RavenGeeVee/universal-qa-agent/discussions/categories/ideas), or share your experience in [Show and tell](https://github.com/RavenGeeVee/universal-qa-agent/discussions/categories/show-and-tell). Follow [Announcements](https://github.com/RavenGeeVee/universal-qa-agent/discussions/categories/announcements) for release updates.

Report reproducible bugs through [GitHub Issues](https://github.com/RavenGeeVee/universal-qa-agent/issues). Keep company details, private repository names, credentials, and confidential code out of public posts.

## Publishing

The shared release package includes Codex and Claude Code manifests and standalone usage documentation. See the [publishing guide](docs/publishing.md) for release preparation, approved verification, GitHub distribution, and the separate OpenAI and Anthropic directory submissions. The [privacy notice](docs/privacy.md) explains local storage and the role of your agent provider and connected tools.

After one-time npm trusted-publisher setup, publishing a stable GitHub release can publish its matching version to npm through [the release workflow](.github/workflows/publish-npm.yml). The tag must match `v<package.json version>`. Complete the approved pre-release checks first; the workflow checks release/package metadata and publishes without automatically running tests. See [GitHub release to npm setup](docs/publishing.md#publish-automatically-from-a-github-release).

## Further documentation

- [Skill artifacts, document types, and storage locations](docs/artifacts.md)
- [Feedback, review, and shared improvements](docs/feedback.md)
- [Installation, Python environments, updates, and troubleshooting](docs/local-development.md)
- [Repository onboarding](docs/repository-onboarding.md)
- [Jira-to-automation workflow](docs/jira-automation.md)
- [Addressing PR review feedback](docs/pr-review.md)
- [Framework migration into a separate repository](docs/framework-migration.md)
- [Dependency upgrades and deprecated API adaptation](docs/dependency-upgrades.md)
- [Knowledge maintenance](docs/knowledge-maintenance.md)
- [Identity, validation, capabilities, and approval controls](docs/p0-design-controls.md)
- [Test commands and coverage](tests/README.md)
- [Publishing and directory submissions](docs/publishing.md)
- [Privacy and data handling](docs/privacy.md)
