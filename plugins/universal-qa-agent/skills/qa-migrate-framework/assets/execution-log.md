# Migration execution log

Keep this file private. Record actual observations only; no credentials, secret environment values, or invented passing results.

## Execution entries

For each attempted command, record time, batch/scenario IDs, source and target snapshot references, exact argument vector, absolute working directory, approval reference, environment label and variable names only, exit status, discovered/executed/pass/fail/skip counts when available, evidence paths, diagnosed cause, and any approved repair/rerun.

Record setup, type/compile checks, scenario discovery, and real application execution as distinct outcomes. Record baseline limitations and distinguish target failures from unavailable environment access. A successful process exit alone is not proof of passing tests.

## Resume checkpoint

Record source/destination identities, branch/commit or no commit, relevant dirty/generated-file fingerprints, ledger state, completed batch, remaining batch, retry count, outstanding approvals, data cleanup status, and blockers. Reconcile changed files or identities before resuming dependent work.
