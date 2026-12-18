# Skill artifacts and expected outputs

This reference describes the full Universal QA Agent workflows shared by Codex, Claude Code, and GitHub Copilot. The **agent repository** is the Universal QA Agent source checkout. The **target repository** is the automation project being onboarded or extended.

Onboarding saves repository knowledge in the agent repository's profile store. Jira generation presents structured planning artifacts and, after approval, changes automation files in the target repository. PR review presents comment dispositions and reply drafts, then applies approved fixes to the target repository. Framework migration creates an approved separate destination repository and private resumable progress documents while leaving the source read-only. A plan, a generated test, and a passing test run are separate outcomes.

## Optional analytics preferences

These are installation/browser preferences, separate from skill outputs and repository profiles. Collection is off until explicitly enabled; see the [analytics policy](privacy.md#optional-analytics) for event fields, controls, and deletion.

| Artifact | Document type | Location and behavior |
| --- | --- | --- |
| CLI `telemetry.json` | JSON (`.json`) | User configuration directory under `universal-qa-agent/`, outside the agent/target repositories and npm package. Created when enabling or disabling telemetry; stores consent and, only while enabled, a random installation ID. `telemetry status` prints its location. |
| Website `uqa-website-analytics-v1` | JSON value in browser local storage, not a repository file | Saved when a visitor chooses an analytics preference; includes a separate random browser ID only while enabled. |
| PostHog events | Structured event records held by PostHog US Cloud | Sent only with the relevant opt-in. No local event log or retry queue is created. Server retention is configured separately by the maintainer. |

## Repository onboarding: `qa-onboard-repo`

The helper locates the profile store using [the configured discovery order](local-development.md#shared-profiles-across-agents). The default layout is:

```text
universal-qa-agent/
└── repo-profiles/
    └── <repository-name>/
        ├── profile.yaml
        ├── conventions.md
        ├── patterns.md
        └── .profile-approved
```

`<repository-name>` is a placeholder for a local readable label. New folders use the target repository directory name; existing folders are matched by the identity recorded inside the profile. An explicit profile-store override changes the storage root. Real onboarded repository names and paths belong in the developer's local profile store, not shared documentation.

| Artifact | Document type | Contents | When it is saved |
| --- | --- | --- | --- |
| `profile.yaml` | YAML (`.yaml`) | Repository identity and scope, languages, frameworks, source paths, commands, restrictions, evidence, and knowledge gaps. | Created as an onboarding draft; accepted-profile updates require approval. |
| `conventions.md` | Markdown (`.md`) | Naming, package/directory conventions, test organization, and implementation rules supported by repository evidence. | Created with the draft; accepted updates require approval. |
| `patterns.md` | Markdown (`.md`) | Reusable test lifecycle, helpers, fixtures, screen/page objects, data providers, and other observed patterns. | Created with the draft; accepted updates require approval. |
| `.profile-approved` | JSON content in an extensionless hidden file | Identity key, digest of the three knowledge files, explicit approval reference, and approval timestamp. | Written by the helper only after explicit approval and successful validation. |
| Focused examples, when useful | Markdown or repository-native source files | Small examples with source provenance. No fixed example filenames are required. | Optional; stored with the repository knowledge when needed. |

The core reusable knowledge consists of the three YAML/Markdown files. The helper checks their identity, schema, and content-bound approval before loading an accepted profile. The approval record covers those three files; optional example files are not part of that digest. Renaming only the enclosing folder preserves its approved contents. Editing a covered file requires review and renewed approval.

The skill also presents a conversational report with the target path, profile path/status, stack, inspected patterns, evidence, and unanswered questions. There is no required separate onboarding report file.

**Target repository:** onboarding inspects files without creating or modifying target code. It does not install a test framework or run target builds/tests.

## Jira automation: `jira-test-generator`

The skill reads the approved profile and current target code, analyzes the issue, presents a plan, and implements only the approved scope.

### Planning and reporting artifacts

| Artifact | Document type | What users receive | Storage behavior |
| --- | --- | --- | --- |
| Requirement analysis | Structured JSON (`.json`) governed by `requirement-analysis.schema.json` | Requirements, acceptance criteria, dependencies, ambiguities, questions, source/retrieval limits, and host capabilities. | Presented for review; no permanent filename or output directory is prescribed. |
| Test scenarios and requirement links | Verified project template/format, or generic CSV (`.csv`) fallback | The project's case fields and step layout, preserving IDs, preconditions, actions, expected results, test data, and requirement links. | Template source, field mapping, format, and intended save location are shown for review; no permanent directory is prescribed. |
| Coverage analysis | Conversation text/tables, with decisions recorded in the JSON automation plan | Existing test evidence and reuse, extend, create, or blocked decisions. | No separate coverage document is required. |
| Automation plan | Structured JSON (`.json`) governed by `automation-plan.schema.json` | Proposed files, rationale, evidence, unresolved gaps, approval scopes, exact command scopes, and approval digest. | Presented before target edits; no permanent filename or output directory is prescribed. |
| User feedback draft | Markdown (`.md`) or conversation text, using the packaged feedback template | Skill/version, observed and expected behavior, sanitized evidence, classification, proposed improvement, and review decision. | Conversation by default; save under the local profile's `feedback/` directory only after agreeing the destination. Shared issues/PRs need separate explicit authorization. |
| Knowledge-update proposal | Structured JSON (`.json`) governed by `knowledge-proposal.schema.json` | New findings, classification, evidence, affected files, and proposed approval scope. | Conditional on discovering new knowledge; accepted knowledge changes are saved only after approval. |
| Helper validation output | JSON printed to command output | Artifact/schema references, validity, and validation errors. | A retained JSON report exists only if output is explicitly captured. |
| Final execution summary | Conversation text/tables | Sources, requirement-to-test traceability, gap decisions, changed files, commands actually run, outcomes, knowledge changes, and outstanding questions. | No mandatory Markdown, Word, PDF, or other report file is created. |

### Test-case template selection

Use the user's explicit template first. Otherwise, discover the project's established template from approved profile references, repository documents/examples, or authorized Jira/Zephyr project read tools. Preserve its field names, order, step layout, required custom fields, and document format. Record the template source and resolve conflicts instead of assuming a universal Zephyr format. Tool availability depends on the active host session.

When no project template can be verified, use [test-case-template.csv](../skills/jira-test-generator/assets/test-case-template.csv). Its columns are Test Case ID, Jira Issue Key, Requirement IDs, Title, Category, Priority, Preconditions, Step Number, Action, Test Data, Expected Result, and Labels. Use UTF-8, one row per step, repeated case metadata, numbered steps, and semicolon-separated requirement IDs. Unknown optional values stay blank. Standard CSV quoting and spreadsheet formula protection apply. This generic review template is not guaranteed to be directly importable into a project's Zephyr configuration.

The internal `test-case.schema.json` representation supports validation and requirement/plan cross-checks. It does not force a parallel JSON test-case deliverable: users review the selected project document or fallback CSV. Preserve project-specific fields in that document, map core test semantics to the internal representation, and disclose mapping gaps. Other structured artifacts such as requirement analyses and automation plans retain their JSON contracts. The helper validates JSON/YAML inputs, not arbitrary project documents or CSV imports; mapping, spreadsheet protection, and export quality currently rely on the agent workflow.

Reading a project template does not authorize uploading test cases to Jira or Zephyr. Publishing/importing is a separate explicitly approved action.

**Permanent planning storage is not standardized.** Files used as validator inputs can be created during a run, but there is no guaranteed per-ticket directory, filename, archive, or retention policy. If you need lasting planning documents, request the exact artifacts, location, and format as part of the task. Any target-repository writes still need approval.

For example, you can request:

```text
Analyze QA-123 and present the automation plan first.
Also propose a location for retained requirement-analysis.json,
test cases in this project's template (or test-cases.csv as a fallback),
automation-plan.json, and a Markdown summary.
Show the paths for approval before saving them.
Do not change automation code or run verification commands yet.
```

Those filenames are illustrative, not enforced defaults.

### Approved implementation in the target repository

| Artifact | Document/file type | Location and conditions |
| --- | --- | --- |
| New or extended tests | Repository-native source, such as `.java`, `.kt`, `.ts`, `.js`, `.py`, or `.feature` | Existing target test directories, following the approved plan. |
| Required screen/page methods, helpers, fixtures, or test data | Repository-native source or data, such as `.java`, `.ts`, `.json`, `.yaml`, or `.csv` | Existing target structure, only when required for approved cases. |
| Framework test reports | Framework-dependent HTML, XML, JSON, or text logs | Framework-configured output directories, only if an approved command runs and produces them. |
| Screenshots, recordings, and traces | Framework-dependent images, video, or trace archives | Produced only when the target framework/configuration captures them during approved execution. |

No particular source extension, directory structure, screenshot, or report is guaranteed across repositories. The agent reuses the target framework's conventions. Writing automation does not establish that it passed; the final summary must identify what was actually executed.

### Changes in the agent repository

Jira generation normally reads the profile rather than rewriting it. A newly discovered repository convention can result in a proposed update to `profile.yaml`, `conventions.md`, or `patterns.md`; persisting accepted knowledge requires explicit approval and renewed profile approval for changed covered files. Shared workflow changes also require explicit approval. Invoking the skill does not itself authorize knowledge changes.

## PR review: `qa-address-pr-review`

The skill uses a supplied PR URL, the current PR revision, Jira requirements, and the approved repository profile. See [the PR review guide](pr-review.md) for invocation and approval boundaries.

| Artifact | Document/file type | Location and conditions |
| --- | --- | --- |
| Review inventory and disposition plan | Conversation text/tables; optional Markdown (`.md`) | Comment/thread links, current-code evidence, Jira context, fix/clarify/disagree/already-addressed/blocked decisions, proposed files, and verification commands. Conversation by default; a saved report needs an agreed path. |
| Approved fixes | Repository-native source or data | Only approved target files, preserving the repository's existing framework and patterns. |
| Verification summary | Conversation text/tables; framework reports only when produced | Lists exact approved commands actually run and their outcomes, plus checks not run. |
| Reviewer replies | Conversation text; optional Markdown (`.md`) | Drafts mapped to review comments before approval; posted reply links after an approved complete round. One complete-plan approval covers commit, push, replies, and resolution of satisfied threads. Local edits alone do not resolve remote threads. |
| Final review status | Conversation text/tables | Distinguishes local implementation, verification, pushed commits, posted replies, resolved threads, and outstanding work. |

No new profile files, mandatory JSON review contract, permanent per-PR folder, or remote review comments are generated automatically. The helper's existing schemas validate their own artifact types; they do not validate the PR disposition table. Profile changes and saved feedback follow the existing approval rules.

## Framework migration: `qa-migrate-framework`

The skill assesses UI, backend API/service, integration, contract, and other source test frameworks against explicit target requirements before committing to supported scope. BDD is optional. Source and destination are separate repositories with separate profile identities; source conventions are evidence, not automatic approval of the target design. See [framework migration](framework-migration.md).

| Artifact | Document/file type | Location and conditions |
| --- | --- | --- |
| Migration plan | Markdown (`.md`) | Default destination `migration/migration-plan.md`, after approval of destination creation and artifact storage. Records source revision, target design, compatibility decisions, pilot/batches, file scope, exact commands and working directories, and approval scope. |
| Scenario ledger | CSV (`.csv`) | Default destination `migration/scenario-ledger.csv`. Maps stable source scenario IDs, assertion/behavior evidence, destination scenarios, status, blockers, approved exclusions, and verification evidence. Supports migrations with expanded or merged scenarios without silently dropping coverage. |
| Execution log | Markdown (`.md`) | Default destination `migration/execution-log.md`. Records actual commands, working directories, outcomes, relevant revisions, completed batches, failures, and the next resumable step. Never stores credentials. |
| Destination framework | Target-native source and configuration | Approved new repository: runner/framework configuration, test implementations, fixtures/helpers or API clients, dependency metadata, setup documentation, and CI configuration as agreed. Backend artifacts may include non-secret contract/schema expectations, test-data setup/cleanup helpers, and approved service/dependency startup configuration. No single target language or extension is mandatory. |
| Runtime evidence | Framework-dependent reports, logs, images, video, or traces | Only when approved commands execute and produce them; keep sensitive output ignored/private. Generated code alone is not verified parity. |
| Destination profile | YAML/Markdown and approval marker | The selected private profile store after destination onboarding and explicit profile acceptance. Source approval is not reused as destination approval. |

The `migration/` directory is private and Git-ignored by default. Report its paths so the user can retain the files for resuming; committing or sharing sanitized progress artifacts is an explicit choice. The plan and log are Markdown, and the ledger is CSV; no new JSON migration deliverable is imposed. Preserve CSV quoting and protect spreadsheet exports from formula execution without losing original scenario meaning.

Statuses distinguish generated/migrated code from verified behavior, blocked work, and explicitly approved exclusions. Pending work remains visible. End-to-end claims require actual execution against the intended accessible application or backend service, with its required dependencies, appropriate data, and environment; compilation, discovery, mocks, or stubs do not establish full behavioral parity. Existing helper schemas validate their own artifact types, not migration ledgers, progress logs, or runtime parity.

## Dependency upgrades: `qa-upgrade-dependencies`

This on-demand workflow inventories dependency versions, checks trusted release information, maps compatibility and deprecated API impact, and applies the author-approved upgrade plan. See [dependency upgrades](dependency-upgrades.md).

| Artifact | Document/file type | Location and conditions |
| --- | --- | --- |
| Version assessment and upgrade plan | Conversation text/tables; optional Markdown (`.md`) | Declared/resolved/installed evidence, direct/transitive relationships, trusted release sources, proposed exact versions, compatibility groups, deprecated/removed APIs, affected files, risks, commands and approval scope. Conversation by default. |
| Upgrade report | Optional Markdown (`.md`) | Use bundled `assets/upgrade-report.md` at an agreed private path when persistence is requested; no mandatory per-upgrade directory. Records actual decisions, approval, changes, results, deferred/blocked items, and remaining work. |
| Approved framework adaptations | Repository-native source, manifests, lockfiles, configuration, CI and docs | Only the approved target scope. Regenerate lockfiles using the appropriate approved package-manager command; preserve unrelated changes. |
| Verification evidence | Conversation output and framework-dependent reports/logs | Only when exact approved commands run. Distinguish dependency resolution/install, compile/type checks, discovery, and runtime tests; a successful install alone does not establish compatibility. |

Reports can reveal internal package names, registry locations, source paths, and release constraints. Keep them private and omit credentials. Existing helper schemas do not validate the upgrade report, release compatibility, or runtime behavior. Proposed profile changes require separate review and acceptance.

## Storage and distribution

- Local profiles under the source checkout's `repo-profiles/` are Git-ignored. The distributed plugin includes the empty template, not onboarded repository knowledge.
- Installed plugin caches contain the packaged skills, helper, schemas, and resources; they are not the profile store or a per-ticket report archive.
- Files under `schemas/` are bundled JSON Schema definitions (`.schema.json`), not artifacts generated by each skill run.
- The skills do not automatically commit, push, publish reports, reply to reviews, resolve threads, or update Jira issues. External changes need an explicit request and the relevant host permissions.

See [onboarding](repository-onboarding.md), [Jira automation](jira-automation.md), [PR review](pr-review.md), [framework migration](framework-migration.md), [dependency upgrades](dependency-upgrades.md), and [knowledge maintenance](knowledge-maintenance.md) for the workflow and approval rules.

The skills support [reviewed user feedback](feedback.md). Local feedback notes do not change profile approval digests or update shared skills automatically. The GitHub feedback issue template is a contribution resource, not a file generated in the target repository.
