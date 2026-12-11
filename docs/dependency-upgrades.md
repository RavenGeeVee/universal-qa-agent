# Dependency upgrades

Use `qa-upgrade-dependencies` to check an automation repository for newer dependency versions, assess compatibility, and adapt the framework after its author or authorized maintainer approves a concrete plan. It works with the repository's actual language, package manager, and test stack, including UI, backend API/service, mobile, integration, and contract tests.

This is an on-demand skill. Installing it does not create a background watcher, scheduled job, automatic update PR, or package installation hook. Invoke it again when you want a fresh version check. A newer release does not necessarily deprecate an API, and a deprecated API may still work; the skill records the actual changes relevant to the proposed version range.

## Availability and setup

Dependency upgrades are included in prepared source release `0.1.9`, which has not been published. Use the updated source checkout until an installed release explicitly includes the skill. From that checkout, rerun the personal-skill installer with the prepared Python environment:

```sh
python3 scripts/install_agent_skills.py --agent codex
```

Choose `claude` or `copilot` for another host. On Windows use the prepared environment's interpreter or `py -3`. Keep the source checkout and selected profile store available, choose one installation method per host, and start a fresh target-repository session. See [setup and environments](local-development.md).

## Invoke the skill

For Codex personal skills:

```text
$qa-upgrade-dependencies
Inspect this automation repository using its approved profile.
Check the framework dependencies for newer stable versions.
Show declared and resolved versions, the latest compatible candidates,
relevant deprecations/removals, affected files, and exact proposed commands.
Wait for the repository author's approval before changing files or installing anything.
```

You can restrict the request to named dependencies, a module, an LTS release line, or exact target versions. In native Codex, select the skill from the picker when installed. Native Claude Code uses `/universal-qa-agent:qa-upgrade-dependencies`; personal Claude skills use `/qa-upgrade-dependencies`. In a supported Copilot session, request `qa-upgrade-dependencies` by name with the same context.

## What happens

1. **Inventory the current state.** Match repository identity and the approved profile, inspect the revision and existing local changes, and identify manifests, lockfiles, dependency constraints, direct/transitive relationships, and relevant runtimes/toolchains. Declared, resolved, and installed versions are different facts; report whichever can actually be established.
2. **Check trusted version sources.** Use the configured registry and authoritative release notes, API references, and migration guides. Record the checked version range and source/date. Distinguish the newest release from the newest compatible candidate, including peer dependencies, BOMs, framework plugins, SDKs, compiler/runtime requirements, LTS policies, and prerelease channels. Private-registry access failures remain unknown or blocked; do not guess replacements or expose credentials.
3. **Map the impact.** Find actual calls and types affected by deprecations, removals, changed defaults, or behavioral changes across tests, helpers, fixtures, configuration, CI, and documentation. Propose compatible dependency groups where required. Preserve assertion meaning and test boundaries rather than merely replacing names or suppressing warnings.
4. **Obtain author approval.** Present exact current-to-target versions, rationale and evidence, affected files, lockfile changes, risks, rollback approach, bounded repair attempts, and exact installation/generation/verification commands with working directories. The approver is the repository author or an authorized maintainer; the skill does not independently authenticate their authority. Package metadata, upstream authors, or a reviewer comment do not grant approval.
5. **Apply the approved upgrade.** Update the selected dependency declarations and affected framework code, configuration, and docs. Where the project uses lockfiles, regenerate them through the appropriate approved package-manager command; otherwise preserve its native resolution mechanism; do not hand-edit resolved dependency graphs or pin transitive dependencies indiscriminately. Inspect generated changes and preserve unrelated updates and user edits. Install hooks, downloaded codemods, and dependency scripts run only within approved command scope.
6. **Verify and report.** Run the exact approved checks, distinguish compilation/type checks, test discovery, and test execution, and report actual outcomes. Attribute known baseline failures and disclose an unrun baseline. Bounded fixes may continue within scope; persistent failures or new requirements remain blocked. A successful install or compile does not establish passing tests or E2E compatibility.

One approval of the complete plan can cover its listed file changes and exact commands without repeated confirmation. Changed versions, additional packages, new commands, or broader code changes need fresh approval. An assessment-only request stays read-only. Production application changes are outside the framework-maintenance scope unless explicitly included. Commits, pushes, PR creation, and shared publication require explicit authorization and the relevant host permissions.

## Outputs and limits

Expect a conversation table showing each dependency's current evidence, proposed version, compatibility decision, affected APIs/files, approval, and verification status. If a persistent report is requested, use the bundled `assets/upgrade-report.md` template and an agreed private save path; no permanent per-upgrade folder or JSON deliverable is imposed. Keep registry details, source paths, and internal dependency names private. Existing helper schemas do not validate the report, version compatibility, or runtime behavior.

Report accepted, deferred, blocked, implemented, and verified items separately, plus files changed, lockfile results, exact commands/outcomes, skipped checks, and remaining deprecations. Real E2E claims require the intended application/service/device environment and data. Do not weaken assertions, hide failures, blanket-skip coverage, or mask warnings to call an upgrade complete. Profile/convention changes remain proposals until separately reviewed and accepted. A resulting PR can use [PR review handling](pr-review.md).

The skill uses the active coding agent and available package tools; it does not bundle a universal dependency scanner or guarantee that every version combination can be upgraded automatically.
