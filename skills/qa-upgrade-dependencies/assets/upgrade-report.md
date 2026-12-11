# Dependency upgrade review and results

Status: draft — this template does not establish author approval or successful verification.

## Context and discovery

Record repository identity/scope, branch/HEAD and relevant dirty-file fingerprints, approved profile reference, package managers/workspaces, check time, registry/documentation provenance, access limitations, and any designated author/maintainer approval requirement. Never record credentials or secret environment values.

| Dependency / ecosystem / owner | Declared / resolved / installed | Available release and source/time | Proposed compatible target / companion constraints | Decision and rationale |
| --- | --- | --- | --- | --- |

Keep unknown versions explicit. Distinguish stable/latest from project-compatible candidates, direct versus managed/transitive dependencies, supported runtimes, and held groups.

## API and framework impact

| Old usage / source location | Confirmed deprecation, removal, or behavior change and documentation | Target replacement and affected files | Preserved behavior / required evidence |
| --- | --- | --- | --- |

Include shared wrappers, fixtures, clients, test discovery/reporting, configuration, CI, and setup instructions as applicable. Record uninspectable dynamic/generated usages as limitations.

## Proposed plan and author decision

Record exact selected targets/constraints, grouped companion/runtime changes, scoped source/config/docs files, expected native lockfile or dependency-resolution changes, baseline strategy, data effects, acceptance criteria, and retry budget. Default to at most two repair/rerun cycles per failing group. Hosted actions are optional explicit scopes.

| Action | Exact argument vector or file/action scope | Absolute working directory/destination | Effects and intended runs | Approval reference |
| --- | --- | --- | --- | --- |

Include installation hooks, generator/codemod provenance and pinned versions, baseline/post-upgrade checks, and bounded retries. Record the actual author's approval, narrower selections, or holds; template completion alone grants no permission.

## Actual execution and outcome

Record actual before/after declared and resolved versions, adapted APIs/files, unexpected resolver changes, command results, baseline comparison, runtime evidence, skipped/unavailable checks, remaining deprecated usages, and blockers. Separate available, approved, implemented, installed/resolved, and runtime-verified states. Do not equate process success with passing tests.

## Resume / handoff

Record the current repository snapshot and changed/generated-file fingerprints, completed and pending groups, target resolution sources, exact approved command/run scopes, retry counts, remaining decisions, profile proposals, and next safe action. Keep private artifacts out of commits unless an explicitly reviewed sanitized copy is authorized.
