# Framework migration

Use `qa-migrate-framework` to assess an existing automation framework against an explicitly chosen target stack and migrate approved scenarios into a separate new repository. The workflow is framework-agnostic: source and target languages, runners, test types, and platform requirements come from repository evidence and your request. It covers UI and backend API/service, integration, contract, messaging, and other test suites where the chosen target can preserve their behavior. Java/Selenium to TypeScript/Playwright and REST Assured/Java tests to pytest/Python service tests are examples, not fixed routes. BDD is optional and must have an explicitly selected compatible runner/integration when requested.

The skill coordinates the active coding agent; it is not a bundled universal source-code translator. It assesses supported mappings, redesign needs, blocked capabilities, and unsupported behavior before proposing scope. It does not promise that every source framework feature has a target equivalent.

## Availability

Migration is included in prepared source release `0.1.9`, which has not been published. Use the updated source checkout until a published release explicitly includes this skill. From that checkout, use the prepared Python environment and rerun the personal-skill installer:

```sh
python3 scripts/install_agent_skills.py --agent codex
```

Choose `claude` or `copilot` instead for another host. On Windows, use the prepared environment's `python.exe` or `py -3` as described in the [setup guide](local-development.md). Keep the checkout available and start a fresh agent session. Choose one installation method per host to avoid duplicate skill registrations.

## Inputs and invocation

Provide the source repository path, an unused destination path, target requirements, migration scope, and the environment in which migrated tests should run. Include required platforms/browsers/devices or service protocols, reporting/CI requirements, any BDD choice, and available application/service/data access when relevant. Unknown requirements are design questions to resolve, not values for the agent to invent. Jira context can help establish expected behavior when available; a Jira issue is not mandatory for migration.

For Codex personal skills:

```text
$qa-migrate-framework
Source: <absolute-source-repository-path>
Destination: <absolute-unused-destination-path>
Target: <language, framework, runner, and test-type requirements>
BDD: <not required, or requested integration/requirements>
Scope: <scenarios or suite to migrate>
Environment: <available application and test-data access; no credentials>

Inspect the source without modifying it. Present compatibility gaps,
the destination design, a representative pilot, scenario/assertion mappings,
and exact installation/verification commands with working directories.
Wait for approval of that complete plan before creating the destination.
```

In a native Codex plugin, select `qa-migrate-framework` from the skill picker when your installed release contains it. In native Claude Code, use `/universal-qa-agent:qa-migrate-framework` with the same context; personal Claude skills use `/qa-migrate-framework`. In a supported Copilot session, ask it to use `qa-migrate-framework` and supply the inputs above.

## Backend and service test migration

For backend suites, inventory endpoint methods and paths, request/response contracts and schema assertions, status/error behavior, authentication/authorization, API clients, data seeding, transactions, cleanup, and real-versus-mocked dependency boundaries. Preserve messaging/eventual-consistency assertions, database effects, idempotency, and retry expectations wherever the source actually tests them. Missing target support becomes a redesign decision or a blocker; do not substitute a UI check for service behavior.

Include approved service/dependency startup, access, test-data mutations, teardown, and exact commands in the plan. Preserve the original integration boundary: a stubbed response does not establish that a migrated service integration works. Secrets remain in the approved runtime environment, never in prompts, fixtures, logs, or committed examples. This skill migrates test automation; migrating production service implementation or deploying a replacement service requires a separately defined scope.

Example backend request, using placeholders and no credentials:

```text
$qa-migrate-framework
Source: <absolute-backend-test-repository-path>
Destination: <absolute-unused-destination-path>
Target: Python, pytest, and an agreed HTTP client for API/service tests
BDD: Not required
Scope: <selected endpoint, contract, and integration scenarios>
Environment: <approved non-production service/dependency environment>

Assess compatibility with the existing REST Assured/Java tests.
Preserve request/response assertions, auth boundaries, data effects,
and cleanup. Propose a representative backend pilot and exact setup,
execution, and teardown commands for approval before creating files.
```

The source and target stack in this example are replaceable inputs. Browser installation and page objects are not prerequisites for an API-only migration.

## What happens end to end

1. **Establish evidence and access.** Inspect source identity, scope, revision, working-tree state, framework versions, scenarios, assertions, lifecycle, helpers, data dependencies, reporting, and CI. Disclose missing files, restricted access, and assumptions. Load the source's approved profile through the bundled helper, preserving profile-store and remote selection; use onboarding when approval is missing.
2. **Assess target compatibility.** Verify available tooling and compatible versions, runner architecture, optional BDD integration, required capabilities, and runtime constraints. Map source behavior to a target equivalent, a needed redesign, a blocker, or an unsupported feature. Do not equate a similar API name with equivalent behavior.
3. **Propose a complete plan.** Show the unused destination path, target architecture, scoped files, private artifact locations, scenario/assertion mappings, pilot and remaining batches, exact dependency-installation and verification commands with working directories, and explicit approval scope. Identify any approved exclusions separately. A new local repository and a hosted repository are separate actions.
4. **Create and onboard the destination.** After applicable approval, scaffold a separate local Git repository and target framework. Preserve the source and reject unsafe or occupied destinations rather than overwriting them. Onboard the generated destination with its own identity and seek profile acceptance before treating its conventions as approved knowledge. Source approval is not transferred to the new repository.
5. **Prove a representative pilot.** Migrate scenarios that exercise the important source patterns and run the exact approved checks. Preserve preconditions, actions, assertions, data boundaries, and cleanup intent. Record failures and limitations; do not weaken assertions or replace the real application with stubs just to obtain green output.
6. **Continue approved batches and checkpoint.** Continue the planned scope after the pilot meets its agreed success criteria. Maintain durable mappings and execution evidence so another session can inspect revisions and resume without duplicating or overwriting work. Material changes to the source, destination, target design, or planned commands require reconciliation and applicable approval.
7. **Report and hand over.** Distinguish migrated code, verified scenarios, blocked items, and explicitly approved exclusions. Include actual commands/results, artifact paths, remaining work, and setup instructions. An optional commit, hosted repository, push, or PR occurs only when explicitly included in the authorized scope; PR feedback can then use `qa-address-pr-review`.

## One workflow, scoped approval

One complete migration-plan approval can cover destination creation, scaffolding, bounded edits, private progress documents, and the exact listed dependency-installation and verification commands with their working directories. The skill carries that approved scope forward without repeatedly requesting the same approval. Honor narrower instructions such as assessment-only or scaffold-only. Destination profile acceptance remains explicit because it approves generated knowledge after inspection.

Changed or additional verification commands need approval before execution. Failed required checks or unavailable application/data access leave dependent work pending. Bounded fixes within the approved plan may continue; do not broaden behavior, silently exclude scenarios, or claim full migration to avoid a failure. Environment access, host permissions, and organization controls still apply. Remote writes are not implied by approval of local migration work.

## Artifacts and privacy

The default private progress directory is `<destination>/migration/`, excluded from Git by default:

| File | Type | Purpose |
| --- | --- | --- |
| `migration-plan.md` | Markdown | Source revision and scope; target design and compatibility decisions; pilot/batches; exact commands; approvals and blockers. |
| `scenario-ledger.csv` | CSV | Stable source scenarios and assertion/behavior evidence mapped to target scenarios; statuses, verification references, blockers, and approved exclusions. |
| `execution-log.md` | Markdown | Actual command outcomes and revisions, completed batches, failures, and the next safe step for resuming. |

The destination also contains the agreed target-native framework files, dependency/configuration files, setup instructions, and any approved CI configuration. Runtime reports, traces, and screenshots exist only when execution produces them. The source and destination profiles live separately in the configured private profile store.

Progress records can contain confidential source paths, scenario names, and behavior. Keep them local, ignored, and free of credentials or secret test data. Explicitly approve any sanitized version before committing or sharing it. Retain the private progress documents when moving or backing up the destination if you need to resume later; uninstalling the plugin does not delete them. See [artifact types](artifacts.md#framework-migration-qa-migrate-framework) and [data handling](privacy.md).

## What counts as successful migration

Generating files establishes only that code was produced. Type checks and scenario discovery establish narrower outcomes than browser/device/API execution. Full end-to-end claims need the intended accessible application or service, its required dependencies, environment, and test data, with preserved behavior and actual execution evidence. Backend evidence must demonstrate the selected endpoint/contract/data or messaging behavior at the approved integration boundary. If the legacy suite could not be run, disclose that baseline limitation rather than claiming measured equivalence.

The ledger retains pending work and distinguishes **migrated**, **verified**, **blocked**, and **excluded** scenarios. Exclusion is a user-approved scope decision; it must not hide unsupported or failing behavior. Report source-to-target mapping coverage and verification coverage separately, including expanded or merged target scenarios without double-counting the source scope. Existing helper schemas do not validate the migration ledger, execution log, or behavioral parity.

“One workflow” means one entrypoint can coordinate the approved migration, fixes, and verification. Large or blocked migrations can require resumed sessions; it is not a guarantee that every framework conversion succeeds in one uninterrupted model response.
