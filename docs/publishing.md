# Publishing Universal QA Agent

The distributable plugin is `plugins/universal-qa-agent`. Codex and Claude Code install the same shared skills, helper, schemas, and empty profile template. Their repository catalogs both use the stable marketplace identifier `universal-qa-local`; that identifier does not mean the repository must be private or local-only.

The prepared source release `0.1.9` adds `qa-upgrade-dependencies` alongside onboarding, Jira generation, PR review, and framework migration. It has not been published. Verify registry availability before publishing and do not advertise dependency upgrades as available through npm until a release containing the skill is published. Source preparation, successful validation, npm publication, a GitHub release, and acceptance into a vendor directory are separate milestones. An npm release does not imply an OpenAI or Anthropic directory listing.

## Release contents and metadata

Before distribution, review these canonical sources and refresh their packaged copies:

| Source | Release purpose |
| --- | --- |
| `plugin.json` | Portable identity, publisher links, and OpenAI presentation metadata |
| `.claude-plugin/plugin.json` | Claude Code identity and publisher metadata |
| `package.json`, `bin/universal-qa-agent.cjs`, `scripts/install_agent_skills.py` | npm metadata and explicit personal-skill setup command |
| `docs/plugin-readme.md` | Standalone `README.md` inside the plugin package |
| `LICENSE` | MIT license included with the distributed plugin |
| `assets/` | Bundled display artwork |
| `skills/`, `schemas/`, `scripts/qa_agent.py` | Workflow instructions and local helper |
| `requirements-core.txt`, `repo-profiles/template/` | Helper dependencies and empty profile template |
| `.agents/plugins/marketplace.json` | Codex catalog pointing to the release folder |
| `.claude-plugin/marketplace.json` | Claude Code catalog pointing to the same release folder |

Keep the plugin name and marketplace identifier stable. Use the same version in `package.json`, both source plugin manifests, and their packaged copies. Increment it for each published update. Review the publisher identity, repository and support links, descriptions, artwork, and [data-handling notice](privacy.md). Public URLs must resolve after the changes are pushed. The project uses the MIT license; include `LICENSE` in the plugin folder, ZIP, and npm package. Anthropic's [pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist) checks the packaged README and license as well as the plugin layout.

Profiles, approval records, saved feedback, credentials, conversations, target repositories, developer configuration, and generated verification results do not belong in the release. Preserve the source checkout's private `repo-profiles` data when preparing a release.

## Prepare and review the release

The packager refuses to replace an existing release directory or archive. Preserve the existing `plugins/universal-qa-agent` directory outside the checkout under an agreed unused temporary path before rebuilding; do not delete private profile stores. Review that move as a separate local action.

After approval for this exact packaging command, run it from the source checkout:

```sh
rtk python3 scripts/package_plugin.py --archive
```

It creates the release folder and `dist/universal-qa-agent-0.1.9.zip`. The ZIP opens directly into the plugin files: `plugin.json`, `.claude-plugin/`, `skills/`, and the remaining public resources, without a wrapper directory. `dist/` is ignored by Git; the clean release folder is committed.

This repository requires approval for every exact verification command. The following are proposed release checks, not a record that they have run:

```sh
rtk python3 -m unittest discover -s tests -v
rtk node --test tests/test_npm_cli.cjs
rtk claude plugin validate --strict ./plugins/universal-qa-agent
rtk claude plugin validate .
```

Review the source and packaged diffs for unintended files and private information. Then perform a clean installation in each intended host with an explicit profile store, the prepared Python environment, and a synthetic repository/ticket. Confirm onboarding, profile approval and reload, Jira planning, project-template or CSV output, PR review, write approval, and the requirement to approve exact verification commands. For migration, also exercise separate source/destination identities, representative UI and backend service-test pilots, scenario/assertion mappings, private progress documents, blocked capabilities, and resuming without overwriting work. Backend acceptance should preserve endpoint/contracts, auth boundaries, dependency behavior, data effects, and cleanup against an accessible approved service environment; browser-only checks or substituted stubs do not prove service integration. For dependency upgrades, exercise declared/resolved version evidence, unavailable private registry access, latest-versus-compatible candidates, deprecated API mappings, author approval, native lockfile regeneration, unrelated-change preservation, bounded fixes, and honest verification reporting. Registration or manifest validation alone does not demonstrate that the workflows run successfully.

For a local Claude Code installation, review and authorize these configuration-changing commands separately:

```sh
rtk claude plugin marketplace add .
rtk claude plugin install universal-qa-agent@universal-qa-local
```

Use the [installation guide](../README.md) for Codex registration and desktop installation. Avoid conflicting local and Git registrations with the same marketplace identifier. Preserve existing host configuration and local profiles.

## Publish the repository release

After the checks pass and the release diff is approved:

1. Commit the public source changes, both catalogs, and refreshed `plugins/universal-qa-agent` folder. Include the required `Co-authored-by: Codex <noreply@openai.com>` trailer for a Codex-created commit.
2. Push the reviewed commit to the intended branch with explicit authorization.
3. Optionally tag that commit as `v0.1.9` and attach the generated ZIP to a GitHub release. Confirm the tag and release destination before publishing.
4. From a clean host setup, install from `RavenGeeVee/universal-qa-agent` using the [documented commands](../README.md#choose-your-installation). Check that it fetches the committed release rather than a development copy.

Once pushed to an accessible repository, the catalogs provide direct GitHub distribution. That does not automatically put the plugin in either vendor's public directory.

## Publish the npm package

The public package is `@ravengeevee/universal-qa-agent`. For subsequent releases, use an account with publishing access to this npm scope and select a new version; do not try to republish `0.1.6`. Keep long-term ownership independent of temporary organization access. The npm package has no runtime Node dependencies and no automatic installation hook; its launcher requires Node.js 22+ and delegates explicit setup to the bundled Python installer.

Publish from the repository root, where `package.json` defines an explicit public-file allowlist. Do not publish the whole checkout or change the existing marketplace sources simply because npm metadata exists. The npm package must include the shared skills, helper, personal installer, launcher, both plugin manifests, schemas, requirements, empty profile template, license, and icon. It must exclude private profiles/feedback, credentials, tests, developer configuration, `scripts/package_plugin.py`, and the nested `plugins/` release tree.

After approval for each exact verification command, inspect the planned contents, build a tarball, and inspect the actual archive before publishing:

```sh
rtk npm pack --dry-run
rtk npm pack
```

Confirm root-layout resources, metadata/version consistency, CLI executable packaging, exclusions, and install behavior in an approved disposable environment. Run the helper and Node tests proposed above; tarball creation does not establish that runtime setup works. A local/global npm install used for testing can modify command links and personal skill locations, so review that action's exact destination first. Do not run `universal-qa-agent install` against a real home directory as an unattended release check.

Only after package review and explicit authorization for the external publication, authenticate and publish from an interactive terminal. Run these commands directly so npm can complete browser-based 2FA without a wrapper changing terminal interactivity:

```sh
npm login --registry=https://registry.npmjs.org/
npm publish --access public --registry=https://registry.npmjs.org/
```

Public scoped packages require the appropriate npm authentication. Follow the current [npm scoped-package publishing guide](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/). An npm release is separate from the OpenAI and Anthropic directory submissions below.

The public user installation is:

```sh
npm install -g @ravengeevee/universal-qa-agent
universal-qa-agent install --agent codex
```

Users can select `claude` or `copilot` instead. These are personal skill links, not native marketplace activation. They still need Python 3.10+, PyYAML/jsonschema, and either a discoverable source checkout or an absolute profile-store override. See the [npm setup guide](local-development.md#npm-personal-skills). Do not recommend transient `npx` or `npm exec` setup; the launcher rejects it to avoid dangling links into an execution cache.

For future releases, increment the npm/plugin versions together, repeat approved artifact checks, and publish a new version. Keep profiles outside npm-managed files. Existing GitHub catalogs continue pointing at `plugins/universal-qa-agent`; changing them to an npm source is an optional later migration after registry availability and host installation have been confirmed.

## GitHub Pages website

The static landing page lives at `docs/index.html`, with `docs/site.css`, `docs/site.js`, and `docs/site-assets/`. It needs no package installation or frontend build. The walkthrough uses synthetic examples and is an illustration, not a live Jira integration or a recorded execution. The website is excluded from the npm runtime package.

To publish at `https://ravengeevee.github.io/universal-qa-agent/`, push the reviewed website files to the repository's default branch. With an account that administers the repository, open **Settings > Pages**, select **Deploy from a branch**, and choose **main /docs**, then save. Keep `docs/.nojekyll` with the site so the static files can be served directly. Wait for the Pages deployment and inspect the resulting URL before calling the site live. Publishing the page does not publish the npm package or submit either vendor directory listing.

Keep the npm tab's publication status and commands aligned with actual registry availability. Update examples with public or synthetic data only. Preserve relative asset URLs so the page works under the repository URL prefix. Do not add private profiles, ticket exports, or credentials to the website.

## Submit for the OpenAI directory

Use the [OpenAI plugin portal](https://platform.openai.com/plugins) and follow the [submission guide](https://developers.openai.com/plugins/deploy/submission). Prepare the publisher's verified developer identity and submission permissions. Upload the plugin ZIP, review metadata and skill findings, resolve required issues, and submit for review. Publish only after approval and your final release decision.

This plugin uses local Git, Python, repository files, and a writable profile store. Its OpenAI metadata declares `requires_local_executor: true`, following the [desktop-only skills guidance](https://developers.openai.com/plugins/deploy/desktop-only#plugins-without-an-mcp-server). It supplies no MCP server. Describe the local runtime requirements and host-provided Jira connection accurately; do not advertise browser-only operation. Package or skill updates require a new ZIP.

## Submit for Anthropic's directory

Open the [Anthropic developer portal](https://claude.ai/directory/manage) and use the [plugin submission guide](https://claude.com/docs/plugins/submit). Enter:

| Portal field | Value |
| --- | --- |
| Repository | `RavenGeeVee/universal-qa-agent` |
| Plugin path | `plugins/universal-qa-agent` |
| Branch or tag | The reviewed release branch or tag |

Use an eligible account with its GitHub connection authorized to push to the repository. Supply a real contact address in the portal. Run portal validation on the final commit, resolve findings, review the listing and data-handling answers, then submit. Complete the portal's review and publish steps; passing a check alone does not make the plugin live.

The directory reads the selected plugin folder. Its local helper requires repository and filesystem access, so confirm support on each surface you intend to list. Anthropic's directory and the `claude-plugins-official` marketplace have different publication routes; the latter is a partner-contact route, as explained in [Claude Code's publishing documentation](https://code.claude.com/docs/en/plugins/publish#submit-to-anthropics-directory).
