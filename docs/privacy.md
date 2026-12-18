# Privacy and data handling

Universal QA Agent provides workflow instructions, a local Python helper, and an npm setup CLI. Website analytics and npm-package telemetry are optional and off until you explicitly enable each one. Package telemetry covers CLI commands and npm postinstall activity when lifecycle scripts run. Profiles and workflow feedback are not automatically sent to the maintainer. Your chosen coding agent and its connected tools process the information used during a workflow under their own account, organization, retention, and privacy settings.

## Optional analytics

Website analytics and CLI telemetry send predefined events to the maintainer's PostHog US Cloud project through `https://us.i.posthog.com/i/v0/e/`. They use separate random IDs and separate consent settings; neither consent enables the other. IDs are pseudonymous: they can associate events from the same browser or installation, but are not linked by this project to names, email addresses, GitHub accounts, or community participation. Download counts are not unique users, and these events represent only participating browsers/installations.

| Surface | Events and application-supplied fields |
| --- | --- |
| Website | `uqa_website_page_view`, `uqa_website_install_copied`, `uqa_website_community_clicked`, `uqa_website_setup_guide_clicked`; random browser ID and `surface: website`; command-copy events also include the installation method (`codex`, `claude`, `copilot`, `npm`, or `source`) and action (`install` or `upgrade`) |
| CLI setup | `uqa_cli_setup_completed`, `uqa_cli_setup_failed`; random installation ID, `surface: cli`, plugin version, `command: install`, selected agent, OS family, and success/failure |
| Other CLI commands | `uqa_cli_command_completed`; random installation ID, `surface: cli`, plugin version, OS family, fixed command category (`help`, `version`, `invalid`, or rejected `install`), and success/failure. Actual arguments are excluded. Telemetry control commands are excluded. |
| npm package lifecycle | `uqa_npm_postinstall`; random installation ID, `surface: npm`, plugin version, OS family, `lifecycle: postinstall`, and npm operation reduced to `install`, `update`, `ci`, `rebuild`, or `other`. This records a hook invocation, not overall npm success or an individual downloader. |

No repository names, paths, Git remotes, usernames, prompts, source code, Jira content, command arguments or copied text, full page URLs, query strings, referrers, credentials, or raw error messages are included in event payloads. We do not load a PostHog SDK, enable automatic capture, record sessions, or identify person profiles. Events request no GeoIP enrichment (`$geoip_disable: true`), no person-profile processing, and a null IP property. PostHog still receives the connection's IP address and HTTP metadata while serving requests; project-side IP discard settings and the provider's own infrastructure policies apply. See [PostHog's privacy policy](https://posthog.com/privacy).

### Your controls

- **Website:** choose **Enable analytics** in the website's **Optional analytics** section. Choose **Disable analytics** to stop future events, cancel pending requests where possible, and remove the browser ID from local preferences. The choice is stored in browser local storage as `uqa-website-analytics-v1`, scoped by the browser to the site origin. Clearing site storage also withdraws saved consent. Do Not Track and Global Privacy Control suppress events, even with a saved opt-in. With blocked storage or JavaScript disabled, analytics stays off.
- **CLI and npm:** run `universal-qa-agent telemetry enable` to opt in to both command and npm postinstall events, `universal-qa-agent telemetry status` to inspect consent and the local ID, or `universal-qa-agent telemetry disable` to stop collection and remove the saved ID. These control commands do not send events, including invalid telemetry-control invocations. Consent uses scope version `2`; an unversioned setup-only preference is not permission to expand collection and requires explicit re-enablement. `DO_NOT_TRACK=1` and truthy `CI` suppress all package telemetry; `CI=false`, `0`, `no`, and `off` are treated as false. There is no automatic opt-in prompt.
- **npm coverage limits:** the postinstall hook reads existing consent without creating preferences, installing agent skills, or running Python. A first install before consent sends nothing. npm operations that skip scripts (including `--ignore-scripts` or installation-script policy restrictions) send no hook event. Updates are visible only if they invoke the hook; dependency reinstalls and rebuilds can also invoke it. npm metadata/search/download requests and arbitrary commands for other packages are not observed. Modern npm has no uninstall lifecycle hook, so uninstall is not tracked. See [npm lifecycle documentation](https://docs.npmjs.com/cli/v11/using-npm/scripts/).
- **Other installation routes:** native plugin installation, direct Python helper commands, and skill invocations do not emit these CLI/npm events. Package telemetry does not measure every use of a skill.

Python helpers do not read `.env` or `POSTHOG_*` variables for analytics, initialize a PostHog SDK, or export logs and exceptions. A configured PostHog token does not authorize collection. Helper errors remain local command output, which may contain private paths or profile values; sanitize that output before sharing it.

CLI preferences live in `universal-qa-agent/telemetry.json` under the user configuration directory: `~/Library/Application Support` on macOS, `%APPDATA%` (or the user profile's `AppData/Roaming`) on Windows, and absolute `$XDG_CONFIG_HOME` (or `~/.config`) on other systems. They stay outside repository profiles and npm-managed files. Uninstalling the package does not remove this file; disable telemetry or remove the file to withdraw consent. Re-enabling after disabling creates a fresh ID.

Analytics failures do not change setup results. Requests have a short timeout, are not queued or retried, and may be blocked by your network or browser. Withdrawing consent stops future collection; it cannot recall events already received by PostHog. Joining a discussion or following announcements is independent of analytics consent and does not subscribe you to email marketing.

### Retention and deletion

Local preferences remain until disabled or removed. As confirmed in PostHog project 827571 on 2026-12-18, received events use the organization default of **one year** under the Free plan. Client IP storage is disabled and the GeoIP enrichment transformation is paused. Server-side deletion timing and provider backups remain subject to PostHog's policies; the client code does not enforce expiry. Maintainers must keep this notice aligned with the actual settings; see the [analytics operations checklist](local-development.md#analytics-operations).

For deletion, note your browser ID shown in **Optional analytics**, or your installation ID from `telemetry status`, before disabling. For website events, the stored PostHog distinct ID is `web-` followed by the displayed browser ID. Contact the maintainer using the contact options on [their GitHub profile](https://github.com/RavenGeeVee), with the ID and approximate date range. Avoid posting the ID publicly; if no private contact channel is available, open a sanitized issue asking for one without including the ID. The maintainer can use the ID to locate events, subject to PostHog's deletion capabilities and backup policies. Losing an ID can prevent locating its events.

## Information used by the workflows

- Repository onboarding reads source files, repository structure, framework configuration, and Git metadata to identify conventions and reusable patterns.
- Jira analysis uses the issue content you provide or that the active agent retrieves through an available connection. Authorized project-template discovery can read related Jira or Zephyr information.
- PR review uses pull-request metadata, diffs, review comments, thread state, and linked Jira context retrieved through the active host or supplied by you.
- Framework migration reads source scenarios, assertions, configuration, helpers/API clients, test-data references, and repository identities. Backend test context can include endpoint/schema expectations, request/response examples, messaging contracts, and data setup/cleanup behavior. It writes only within approved destination scope; source paths and behavior mappings can appear in private migration records.
- Dependency upgrades inspect manifests/lockfiles, package versions, dependency relationships, affected code, registry metadata, release notes, and migration guidance. Private package names, registry locations, source paths, and compatibility decisions can appear in the assessment or optional saved report. Registry credentials remain with the approved host/package-manager environment.
- The agent can include relevant code, ticket content, review discussions, profile knowledge, and generated artifacts in its model context. Review your provider's settings and organization rules before using confidential material.

Jira authentication and other service credentials belong to the host's integrations. The plugin does not supply these connections or request that credentials be saved in a profile. Installing Python dependencies, fetching a plugin update, or using a connected tool can contact external services; this plugin does not make the agent session an offline environment.

## Local storage

Approved profile knowledge consists of `profile.yaml`, `conventions.md`, and `patterns.md`. It can contain the repository's name, filesystem root, normalized Git remote or canonical filesystem identity, subproject scope, evidence paths, framework details, and local command conventions. The hidden `.profile-approved` record binds approval to the repository identity and file-content digests. Those digests do not anonymize the profile's other contents.

Profiles live in the discovered source checkout's `repo-profiles` directory or an explicitly selected absolute profile store. The standard checkout store is Git-ignored; a custom store needs its own access controls and exclusions from sharing or synchronization. The release package includes only the empty profile template.

Migration defaults to private Git-ignored `migration/` Markdown/CSV progress records in the destination repository. They can reveal source paths, scenario names, behavior, revisions, and environment references; retain them privately for resuming and share only an explicitly approved sanitized version. Credentials and secret test data must not be copied into these records or the generated framework.

Dependency assessments remain in conversation unless an upgrade-report save path is agreed. Keep saved reports private and free of registry tokens, credential-bearing URLs, and secret environment values. Installing the skill does not start scheduled registry queries or automatic upgrades.

Generated tests are saved only to approved target locations. Planning reports and feedback remain in the conversation unless a save location is agreed. Saved feedback may contain project details and needs the same protection as profiles. Framework logs, reports, screenshots, and traces can also contain sensitive data when verification is authorized.

## Sharing, retention, and deletion

The workflows require explicit approval before publishing to Jira, pushing commits, posting review replies, resolving threads, submitting feedback, or making other external writes. Review the destination and exact content first. Public feedback should use synthetic examples and exclude private repository names, paths, tickets, credentials, profiles, approval records, and raw conversations. See the [feedback workflow](feedback.md).

Local files remain until you delete them; uninstalling a plugin does not delete profiles, generated repository files, reports, or host conversation history. Remove the relevant local files when no longer needed, and use your agent provider's controls for conversations and connected-service records. The maintainer cannot delete data held by those providers or in your own storage.

For a public project question, use the [repository issue tracker](https://github.com/RavenGeeVee/universal-qa-agent/issues) with sanitized details. Do not post private data or credentials there.
