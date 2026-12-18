# Installation and operation guide

Universal QA Agent provides the same five workflows through native plugins for Codex, Claude Code, and GitHub Copilot CLI, or personal skills for supported local clients. Install on the machine where the coding agent runs, then open any target automation repository in that agent. The [README](../README.md) gives per-agent commands and first-use prompts; this guide covers environment setup and operation.

## Prerequisites

- Git and Python 3.10 or newer.
- Node.js 22 or newer and npm when using the npm installation.
- An installed, signed-in coding agent supporting the chosen native plugin or local Agent Skills installation.
- Read access to the target repository and write access to the local profile store. Implementation additionally needs target-file write access.
- A connected Jira integration in the active session, or the issue key, description, and acceptance criteria supplied in the request.

For source installation or default profile-store discovery, clone into a stable location. The [npm route](#npm-personal-skills) can run without a checkout when an explicit profile store is supplied.

```sh
git clone https://github.com/RavenGeeVee/universal-qa-agent.git
cd universal-qa-agent
```

The source checkout holds the shared skills and installers. Personal installation creates links to that checkout; keep the whole checkout available so skills can resolve their helper and schemas. The helper also uses a discovered source checkout for profile storage. A plugin installation needs a local source checkout for default discovery, or an explicit profile-store override.

Examples use standard command names. If you use RTK, prefix supported shell commands with `rtk`. No installation, dependency, or verification command is run merely by reading this guide.

## Analytics operations

Optional website and npm-package analytics use PostHog US Cloud project **827571**. The `phc_` project ingestion token is public client configuration, not a personal or project-secret API key. It permits event submission, not dashboard access. Keep dashboard, personal API, and management credentials out of this repository. Browser and package collectors call the public capture endpoint directly, with no runtime SDK dependency. Package consent covers CLI commands and a telemetry-only npm postinstall hook; neither hook nor skill installation opts users in. See the [event inventory and consent policy](privacy.md#optional-analytics).

`posthog.json` identifies the maintainer's PostHog project for management tools; it is not application consent or runtime configuration. The public capture configuration is bundled in the browser and npm CLI. No `.env` file or `POSTHOG_*` environment variables are needed by the plugin. Python helpers do not load `.env`, initialize analytics SDKs, export logs, or capture exceptions. Configure dashboards using only the documented website/CLI/npm events; profile loading, profile approval, and artifact validation stay local.

Before deploying these changes:

1. In PostHog, open project **827571**, confirm US Cloud and the configured project token, and keep **Settings → Project → General → IP data capture** set to discard IPs (confirmed enabled on 2026-12-18). The GeoIP transformation was saved as **Paused** on 2026-12-18; keep it paused and confirm that state before deployment. Clients also request GeoIP suppression on every event. See [PostHog's collection controls](https://posthog.com/docs/privacy/data-collection).
2. Project settings checked on 2026-12-18 show the Free plan default of **one year** for event retention. Keep `docs/privacy.md` aligned with the actual provider setting; do not describe a shorter client-enforced retention period. Client settings do not enforce server retention.
3. Keep automatic capture, session recording, person identification, and integrations that forward events disabled for this project. Configure an ingestion/billing alert or usage cap where available, since a public ingestion token can receive fabricated events.
4. After explicit command approval, run the [local mocked tests](../tests/README.md). Do not send a live test event just to validate source changes. For an approved live check, explicitly opt in on a synthetic setup, confirm only documented fields in PostHog, then disable telemetry and delete test events.
5. Deploy the website and publish a new npm version through the existing release process. Published npm versions are immutable; changing this checkout does not update installed packages. Native plugin installation and Python helpers do not emit CLI setup events.

Create dashboard trends for `uqa_website_page_view`, `uqa_website_install_copied` (break down by `method`/`action`), `uqa_website_community_clicked`, and `uqa_cli_setup_completed` (break down by `agent`, `os`, or `plugin_version`). Compare completed and failed setup events, use `uqa_cli_command_completed` for other command categories, and break down `uqa_npm_postinstall` by `operation`/`plugin_version`. Hook events cover only existing opt-ins when scripts execute, not first downloads before consent, uninstall, registry queries, or final npm success. A community click is not proof of joining; browser and CLI IDs are separate and cannot form a reliable cross-device conversion funnel. Counts are participating installations/browsers, not named users or a mailing list.

The npm script is `postinstall: node bin/universal-qa-agent.cjs _npm-postinstall`. It runs no installer or Python command, never creates consent, and returns success even when collection is unavailable. Release packing/publishing uses `--ignore-scripts` and must keep doing so. Lifecycle testing requires separate approval because a real install could run package scripts; the Node tests mock the transport and invoke the guarded entry point directly. Setup-only consent is insufficient for this broader scope; explicitly enable the versioned command/npm preference before testing opted-in events.

For a deletion request, privately obtain the distinct ID and relevant dates, find the associated events, and use PostHog's event-data deletion controls or support process. These collectors disable person profiles, so deleting a person profile alone is not proof that events were erased. Confirm completion and any provider retention limitations to the requester. Do not identify events by scraping community identities.

## Python environment

Use a dedicated environment for PyYAML and jsonschema. On macOS/Linux, from the checkout:

```sh
python3 -m venv ~/.venvs/universal-qa-agent
source ~/.venvs/universal-qa-agent/bin/activate
python3 -m pip install -r requirements-core.txt
```

Launch a terminal-based agent from that activated shell. For a GUI agent or existing editor process, specify the helper interpreter explicitly in your first request:

```text
Use /absolute/home/.venvs/universal-qa-agent/bin/python
for Universal QA Agent helper commands.
```

Replace `/absolute/home` with your actual home directory. Activating an environment in one terminal does not configure an already-running desktop app. You can also use the full interpreter path for every helper command without activation:

```sh
~/.venvs/universal-qa-agent/bin/python /absolute/path/to/universal-qa-agent/scripts/qa_agent.py profiles
```

The shared plugin package includes `requirements-core.txt` and its helper; a Python environment with those dependencies must still be available to the local agent runtime. Plugin installation does not install Python packages, configure Jira connections, or change host permissions.

## npm personal skills

All five skills, including dependency upgrades, are available in version 0.1.9 and later; see [source setup](dependency-upgrades.md#availability-and-setup) for the checkout route. Install [@ravengeevee/universal-qa-agent](https://www.npmjs.com/package/@ravengeevee/universal-qa-agent) globally, then set up the personal skills for your chosen agent:

```sh
npm install -g @ravengeevee/universal-qa-agent
universal-qa-agent install --agent codex
```

Select `claude` or `copilot` instead of `codex`, or repeat the setup for each host. Node.js 22+ runs the dependency-free launcher, which invokes the bundled Python personal-skill installer. Python 3.10+ is required. npm downloading the package does not change agent configuration; only the explicit `install --agent` command creates the selected host's skill symlinks or Windows junctions. Native marketplace plugins remain a separate alternative; do not enable both methods for the same host.

To try a locally built release, first obtain approval for `npm pack --ignore-scripts` and inspect the produced tarball as described in the [publishing guide](publishing.md#publish-the-npm-package). From the directory containing that reviewed tarball, install it locally into the global npm location:

```sh
npm install -g ./ravengeevee-universal-qa-agent-0.1.10.tgz
universal-qa-agent install --agent codex
```

Review these actions separately before running them: global npm installation changes the command links, while the setup command changes personal skill links for the selected host. Use an approved test environment and inspect existing destinations first. The local route has the same Python and profile-store requirements as registry installation, and does not publish anything to npm.

Use a persistent global installation. `npx` and `npm exec` setup are rejected because links into a disposable execution cache can break. Keep the global package installed for as long as its personal skills are in use. Removing it leaves links that must be reviewed and removed explicitly; it does not delete private profiles.

On macOS/Linux, prepare the helper dependencies from the installed package:

```sh
python3 -m venv ~/.venvs/universal-qa-agent
source ~/.venvs/universal-qa-agent/bin/activate
python3 -m pip install -r "$(npm root -g)/@ravengeevee/universal-qa-agent/requirements-core.txt"
export UQA_PYTHON="$HOME/.venvs/universal-qa-agent/bin/python"
```

On Windows PowerShell:

```powershell
py -3 -m venv "$HOME\.venvs\universal-qa-agent"
$npmRoot = npm root -g
& "$HOME\.venvs\universal-qa-agent\Scripts\python.exe" -m pip install -r "$npmRoot\@ravengeevee\universal-qa-agent\requirements-core.txt"
$env:UQA_PYTHON = "$HOME\.venvs\universal-qa-agent\Scripts\python.exe"
```

`UQA_PYTHON` selects the installer's interpreter; also tell the coding agent to use that full interpreter path for helper commands. The CLI neither installs Python dependencies nor persists environment settings into an existing editor or desktop agent.

Profiles still resolve to an existing discoverable source checkout. npm packages are not source checkouts and are never the default profile store. When no checkout is available, select a private absolute store before launching the host, for example:

```sh
export UQA_PROFILES_DIR="$HOME/qa-agent-profiles"
```

In PowerShell, use `$env:UQA_PROFILES_DIR = "$HOME\qa-agent-profiles"`. Alternatively, tell the agent to pass the same absolute `--profiles-dir` before every helper subcommand. Use an existing profile store when continuing work; setup does not migrate profiles or create a new default store. Custom stores need their own privacy controls and sharing exclusions. See [shared profiles](#shared-profiles-across-agents).

Start a fresh target-repository session and invoke the personal skill names: `$qa-onboard-repo` in Codex, `/qa-onboard-repo` in Claude Code, or `qa-onboard-repo` by name in Copilot. Use `jira-test-generator` after the profile has been reviewed and approved.

## Windows installation

From the checkout in PowerShell:

```powershell
py -3 -m venv "$HOME\.venvs\universal-qa-agent"
& "$HOME\.venvs\universal-qa-agent\Scripts\python.exe" -m pip install -r requirements-core.txt
```

Use the full environment interpreter to select your agent:

```powershell
& "$HOME\.venvs\universal-qa-agent\Scripts\python.exe" scripts/install_agent_skills.py --agent codex
& "$HOME\.venvs\universal-qa-agent\Scripts\python.exe" scripts/install_agent_skills.py --agent claude
& "$HOME\.venvs\universal-qa-agent\Scripts\python.exe" scripts/install_agent_skills.py --agent copilot
```

Run only the commands for the agents you want. Ask your coding agent to use that same full interpreter path for helper commands. The installer tries directory symlinks and uses Windows junctions if symlink creation is unavailable. Quote paths containing spaces.

## Codex plugin

Register the GitHub marketplace:

```sh
codex plugin marketplace add RavenGeeVee/universal-qa-agent
```

Restart the ChatGPT desktop app. In the Plugins Directory, choose **Universal QA Local** and install **universal-qa-agent**. Start a fresh Codex conversation in the target repository and select the plugin's onboarding skill. Use the exact name shown in the skill picker, including a namespace if displayed.

The catalog identifier is `universal-qa-local`; its source package is `plugins/universal-qa-agent`. Marketplace registration and plugin installation are separate steps. See the [official Codex marketplace guidance](https://developers.openai.com/plugins/build/plugins#add-a-marketplace-from-the-cli).

For a source checkout used in plugin development, you can register a local marketplace instead:

```sh
codex plugin marketplace add /absolute/path/to/universal-qa-agent
```

Use the GitHub registration for Git-backed updates. Client availability and organization settings can affect plugin discovery.

## Claude Code plugin

Register the marketplace and install the plugin:

```sh
claude plugin marketplace add RavenGeeVee/universal-qa-agent
claude plugin install universal-qa-agent@universal-qa-local
```

Open the target repository in a fresh Claude Code session. Invoke `/universal-qa-agent:qa-onboard-repo`, review and approve the profile, then invoke `/universal-qa-agent:jira-test-generator QA-123`. See [Claude Code's marketplace documentation](https://code.claude.com/docs/en/plugin-marketplaces).

## Copilot CLI plugin

Register the marketplace and install the plugin:

```sh
copilot plugin marketplace add RavenGeeVee/universal-qa-agent
copilot plugin install universal-qa-agent@universal-qa-local
```

Open the target repository in a fresh Copilot CLI session. Ask the agent to use `qa-onboard-repo`, then use `jira-test-generator` with a Jira key after profile approval. See [Copilot CLI's plugin reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference). Native CLI installation does not install a VS Code extension or provision cloud agents. Use the personal skill alternative below for local clients that support it.

All three hosts install the same release directory, `plugins/universal-qa-agent`, using marketplace identifier `universal-qa-local`. Codex reads `.agents/plugins/marketplace.json`; Claude Code and Copilot CLI can read `.claude-plugin/marketplace.json`. The catalogs and host manifests provide compatibility metadata; the shared workflows remain in root `skills/`. These repository catalogs support direct GitHub installation; they do not imply listing in a public plugin directory.

## Personal skills

From an activated Python environment in the source checkout:

| Agent | Command | Personal destination |
| --- | --- | --- |
| Codex | `python3 scripts/install_agent_skills.py --agent codex` | `~/.agents/skills` |
| Claude Code | `python3 scripts/install_agent_skills.py --agent claude` | `~/.claude/skills` |
| GitHub Copilot | `python3 scripts/install_agent_skills.py --agent copilot` | `~/.copilot/skills` |

No `--agent` flag selects Claude Code and GitHub Copilot together. The installer preflights selected destinations and refuses unrelated occupied paths. Use one installation method per host to avoid duplicate plugin and standalone skills. Copilot also recognizes some shared skill locations, so check for duplicate entries when installing multiple local agents.

Start a fresh session after installation. In Codex, invoke `$qa-onboard-repo` and then `$jira-test-generator QA-123`. In Claude Code, invoke `/qa-onboard-repo` and then `/jira-test-generator QA-123`. In a supported local Copilot client, request the skill by name in agent chat. The [README](../README.md) has full prompt examples.

These commands install personal skills on your local machine. Cloud sessions run in separate environments and need their own source resources, Python environment, and profile-store access.

## First use in each repository

1. Open the target automation repository in your selected agent. Tell it which Python environment to use.
2. Invoke `qa-onboard-repo`. The agent inspects code and configuration, then presents repository identity, framework, conventions, reusable patterns, evidence, and open questions.
3. Review the draft. After your explicit approval, the helper validates it and writes a content-bound approval record.
4. Invoke `jira-test-generator` with an issue key. Supply issue content if Jira retrieval is unavailable.
5. Review requirements, traceable cases, existing coverage, proposed files, and command scopes. Approve implementation before target edits.
6. Approve the exact argument vector and working directory before verification runs. Review actual results and unresolved gaps afterward.
7. After an explicitly authorized push and PR creation, invoke `qa-address-pr-review` with the PR URL and Jira key. Review and approve one complete plan covering fixes, exact verification commands and working directories, commit, push, replies, and resolution of satisfied threads. The skill completes those stages without asking again for the same scope. Failed required checks or unavailable permissions leave dependent stages pending; merging and Jira updates are outside the default round. See [PR review setup and prompts](pr-review.md).

The profile helper performs deterministic checks. The coding agent uses its own model and tools for analysis, planning, and code changes. Profile-store writes, target edits, commands, and Jira access remain subject to the active host's permissions.

## Migrating a framework

Use `qa-migrate-framework` with the source path, an unused separate destination path, and the target framework/language/test-type requirements. The workflow covers UI and backend API/service, integration, contract, and other test frameworks, assessing capability mapping rather than assuming every source feature transfers. BDD is optional; select a compatible runner/integration in the target design when requested. It keeps the source read-only and uses its approved profile, then onboards the new destination after scaffolding with its own identity and approval.

One approved migration plan can cover destination creation, scaffolding, bounded edits, and the exact dependency-installation and verification commands with their working directories. Honor narrower approval and obtain fresh approval for changed commands or scope. Start with a representative pilot, then continue approved batches; preserve assertions and record blocked or unsupported behavior. For backend suites, include request/response and schema assertions, auth boundaries, service dependencies, data/transaction effects, messaging where applicable, and startup/cleanup scope. Full end-to-end evidence requires the intended application or service, its dependencies, environment, and test-data access. Commits, hosted repository creation, pushes, and PRs occur only when explicitly included in scope. See [setup, prompts, artifacts, and resume behavior](framework-migration.md).

## Maintaining dependencies

Invoke `qa-upgrade-dependencies` with the repository or module scope, selected packages if any, and release policy such as stable/LTS or exact target versions. It inventories declared/resolved dependencies and checks trusted registry/release guidance on demand; it does not create a background updater. Review compatibility groups, deprecated/removed APIs and affected usages, exact versions, files, lockfile changes, and installation/generation/check commands before author or authorized-maintainer approval.

One complete plan approval covers the listed changes and exact commands without repeated confirmation. Additional packages, versions, or commands require fresh approval. Where lockfiles are used, regenerate them with the approved native package-manager command and inspect unrelated changes; otherwise retain the existing resolution mechanism. Report installs, compile/type checks, discovery, and runtime tests separately; unavailable environment access remains unverified. Commits, pushes, PRs, and profile updates retain their own approval scopes. See [dependency upgrades](dependency-upgrades.md).

## Shared profiles across agents

Profiles are stored in the selected Universal QA Agent source checkout's `repo-profiles` directory, on both macOS/Linux and Windows:

```text
<source-checkout>/repo-profiles/<repository-name>/
```

The helper resolves the store in this order:

1. An explicit absolute `--profiles-dir` argument.
2. An absolute `UQA_PROFILES_DIR` environment value.
3. The source checkout containing the running helper. It can have a different folder name.
4. A source checkout resolved from personal skill links under `~/.agents/skills`, `~/.claude/skills`, or `~/.copilot/skills`.
5. A recursive search within the user's home directory for a source folder named `universal-qa-agent`.

A source candidate must contain `scripts/install_agent_skills.py`, `scripts/package_plugin.py`, and `repo-profiles/template/profile.yaml`. These markers distinguish the editable checkout from an installed plugin or npm package, which does not ship the packager. The home search does not follow directory symlinks and skips hidden/cache/dependency directories, `Library`, `AppData`, `plugins`, and `repo-profiles`. A checkout outside this search can still be found through its personal skill link; otherwise select its profile directory explicitly.

If discovery has no match, the helper asks for a source checkout or an explicit store. If it finds multiple candidates at a discovery step, it requires an override instead of guessing. Discovery does not create directories, move profiles, or write into plugin caches. Treat installed plugin files as read-only; onboarding writes to the resolved profile store.

New profile directories use the target repository directory name: `repo-profiles/<repository-name>/`. Existing descriptive folder labels are supported through the repository identity stored inside `profile.yaml`. The helper scans direct profile directories and requires one identity match; it does not use the folder label as identity. Use placeholders in shared examples; keep real repository names and paths in local profiles.

The SHA-256 identity key remains internal to the profile and approval record. Approved records bind `profile.yaml`, `conventions.md`, and `patterns.md` to the accepted contents; renaming only the enclosing folder does not change those contents. Duplicate folders for one identity are ambiguous. If another identity occupies the default name, the helper refuses to overwrite it. Rename the existing profile folder descriptively or choose another store, then retry. This also applies to monorepo subprojects with matching directory names.

All local profiles in the checkout are ignored by Git, while packaging includes only `repo-profiles/template/`. Existing profiles in another store remain untouched; select that store explicitly or copy the reviewed profile folder into the selected store while preserving its approval record and avoiding duplicate identities.

Git identity uses `origin` when present, or the only configured remote. If several remotes exist without `origin`, select one explicitly with `--remote`. Monorepo subdirectories have separate scopes. Without a usable remote the helper uses the canonical filesystem path. Different SSH host aliases can produce different normalized identities; keep the defining remote consistent when sharing a profile across checkouts.

To use a custom store, export an absolute path before launching the agent.

macOS/Linux:

```sh
export UQA_PROFILES_DIR="$HOME/qa-agent-profiles"
```

Windows PowerShell:

```powershell
$env:UQA_PROFILES_DIR = "$HOME\qa-agent-profiles"
```

Set the same value in every agent process that should share the store. Desktop apps launched separately may need the setting supplied through their own environment or helper arguments. The helper accepts `--profiles-dir` before a subcommand; relative store paths are rejected.

From the source checkout, examples using the configured Python environment are:

```sh
python3 scripts/qa_agent.py profiles
python3 scripts/qa_agent.py profile-path --repo /absolute/path/to/target
python3 scripts/qa_agent.py profile --repo /absolute/path/to/target
python3 scripts/qa_agent.py --profiles-dir /absolute/profile-store profiles
```

`profile-path` prints a destination without creating it. The onboarding workflow creates drafts; `approve-profile --repo <target> --approval-reference "<approval note>"` is used only after the user has reviewed and explicitly approved the profile. Keep private knowledge out of the plugin package.

## Updates

For a Git-backed Codex marketplace:

```sh
codex plugin marketplace upgrade universal-qa-local
```

Refresh/reinstall the plugin in the desktop interface as appropriate and start a new conversation. The host can load a cached installation rather than your source checkout.

For Claude Code, refresh the catalog and use its plugin manager to update the installed plugin:

```sh
claude plugin marketplace update universal-qa-local
```

For Copilot CLI:

```sh
copilot plugin marketplace update universal-qa-local
copilot plugin update universal-qa-agent
```

Restart the relevant agent session after updating. Native plugin updates use the release package; they do not refresh an independent source checkout or install helper dependencies.

For personal skills, update the source checkout and its Python environment:

```sh
git pull --ff-only
python3 -m pip install -r requirements-core.txt
```

The links continue to use the same source path. If you move the checkout, inspect the existing link destinations and reinstall from the new location; do not overwrite unrelated skills. Profiles stay in the selected source checkout's `repo-profiles` directory or explicit store, outside the release package. Preserve that directory when moving or replacing a checkout.

For npm personal skills, update the published global package, rerun setup for each selected host, and start fresh agent sessions:

```sh
npm install -g @ravengeevee/universal-qa-agent@latest
universal-qa-agent install --agent codex
```

Use the matching agent selection for Claude Code or Copilot. Preserve the existing source checkout or absolute profile store. Reinstall the Python requirements in the chosen environment if dependencies change; npm does not do that automatically.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Marketplace is not configured as a Git marketplace | Register the GitHub source instead of a local folder: remove the `universal-qa-local` registration, then run the GitHub `marketplace add` command. This changes the catalog registration, not saved QA profiles. |
| Skill does not appear | Start a fresh session, inspect the relevant personal skills directory or enabled plugin, and confirm the client supports that skill location. Check organization policy and duplicate skill names. |
| Installer refuses an existing destination | Inspect whether it belongs to this checkout or another skill. Resolve the conflict explicitly; the installer preserves unrelated paths. |
| YAML/schema dependency error | Use the prepared environment's Python and install its requirements. Confirm the agent uses that interpreter, not the system interpreter. |
| Profile store access denied | Grant scoped access to the discovered checkout's `repo-profiles` directory or select an approved absolute location. Keep the store consistent across agents. |
| Source checkout is missing or ambiguous | Keep one discoverable source checkout, or select the intended `repo-profiles` directory with `UQA_PROFILES_DIR` or `--profiles-dir`. Installed plugin caches are not source candidates. |
| Profile is missing or cannot be loaded | Onboard the exact repository identity/scope and review the reported validation or approval mismatch before proceeding. |
| Jira cannot be retrieved | Connect an available Jira integration or supply the issue description and acceptance criteria. |
| npm package is not found or access is denied | Confirm the requested version exists and your npm configuration can reach `https://registry.npmjs.org/`. The published package is `@ravengeevee/universal-qa-agent`; a locally built future version is not available on the registry until published. |
| npm CLI cannot start Python | Install Python 3.10+ or set `UQA_PYTHON` to the absolute executable path of a prepared environment. |
| npm setup rejects a transient execution cache | Install globally with npm, then invoke `universal-qa-agent` directly instead of through `npx` or `npm exec`. |

## Release maintenance

Root `skills/`, `schemas/`, `scripts/qa_agent.py`, `scripts/install_agent_skills.py`, `bin/universal-qa-agent.cjs`, `package.json`, `requirements-core.txt`, `repo-profiles/template/`, `assets/`, `plugin.json`, `.claude-plugin/plugin.json`, `LICENSE`, and `docs/plugin-readme.md` are the canonical package sources. The plugin package uses `docs/plugin-readme.md` as its standalone `README.md` and includes the MIT license. The native plugin catalogs use the same clean release at `plugins/universal-qa-agent` for all three hosts. Commit it with the Codex catalog at `.agents/plugins/marketplace.json` and the Claude Code/Copilot CLI catalog at `.claude-plugin/marketplace.json`. Marketplace catalogs stay at the repository root; the packaged Claude manifest provides the plugin's metadata inside the release.

Refresh the release with `python3 scripts/package_plugin.py`, or add `--archive` to also create the versioned submission ZIP under `dist/`, after obtaining approval for that exact packaging command. The packager includes only public resources and refuses to overwrite an existing package or archive. Preserve the previous release directory outside the checkout before rebuilding, then commit the refreshed release alongside the source changes. Personal links use the root sources; native marketplace installations use the packaged copy. Do not duplicate workflows into host-specific directories. See [publishing](publishing.md) for release checks and the separate public directory submission routes.

The npm package is published from the repository root using the `package.json` public-file allowlist. Keep its version equal to both plugin manifests. Inspect the actual npm tarball before publishing; private profiles, source-only packaging code, tests, and nested releases must not ship. npm registry publication and switching marketplace sources to npm are separate actions. The existing catalogs continue to use their GitHub release folder until a published registry package is explicitly adopted.

## Verification policy

Builds, tests, lint, formatting, and validation commands require approval for the exact command before execution. The test command is documented in [tests/README.md](../tests/README.md). Keep command completion, passing tests, and live host workflow verification distinct in reports.
