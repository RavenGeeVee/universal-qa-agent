# Framework migration plan

Status: draft — no approval implied by this template.

## Source snapshot

Record canonical repository/subproject path, credential-free identity and selected remote, branch/commit, relevant dirty-file fingerprints, approved profile reference, inspected files, discovered scenario/dataset counts, and discovery limits.

## Target design and capability mapping

Record the distinct destination path/identity, chosen language/runtime/framework/runner and versions, optional BDD decision, platform/environment matrix, authoritative compatibility sources, native configuration/layout, and setup/data/cleanup/reporting/CI requirements.

For backend service tests, include protocol/endpoint and contract mappings, authentication/authorization, response/error assertions, persisted or message side effects, real versus mocked dependency boundaries, required services/databases/brokers, isolated test data, and approved startup/teardown effects. Apply these fields only where relevant to the source suite.

| Source capability | Evidence | Target equivalent or redesign | Gap/decision |
| --- | --- | --- | --- |

## Scenario scope and batches

Link scenario-ledger.csv; define selected scenarios/datasets, representative pilot, remaining batches, assertion preservation, proposed exclusions with rationale, and limits on application/test-data effects. Record unsupported capabilities explicitly.

## Execution and approval scope

| Action | Exact command argument vector or file/action scope | Absolute working directory/destination | Expected effect and prerequisite | Approval reference |
| --- | --- | --- | --- | --- |

Include destination creation, Git initialization, files, dependency/tool installation, verification, cleanup, and a bounded repair/rerun budget. Default: at most two repair/rerun cycles per failing batch. Hosted creation, commits, pushes, and PRs are optional explicit scopes. Never put secret values in this record.

## Acceptance criteria and approval record

Define what counts as migrated and verified, required baseline/target evidence, dataset/count reconciliation, blockers, and pending decisions. Record the user's actual approval reference and exact covered scope; template completion alone grants no permission.

## Checkpoint

Record destination branch/commit or no commit, generated-file fingerprints (including uncommitted files), source snapshot, last completed batch, next batch, command/result log references, profile status, and drift needing reconciliation.
