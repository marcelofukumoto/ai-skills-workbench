---
name: my-harvester-docs
description: Write or update Harvester documentation in harvester/docs (docs.harvesterhci.io) for a Harvester issue and open it as a draft docs PR. Finds every page the change touches, writes to the SUSE docs team's style (select and bold UI labels, numbered steps, alt text, admonitions, version and feature labels), takes screenshots from a real Harvester, checks links and the Netlify Deploy Preview, and opens a signed-off draft PR with the harvester org template, linked with "Issue <url>". Use when My Work's Start doc opened this workspace, when an issue has require/doc, or when asked to document a Harvester UI or feature change.
---

# Harvester Docs: Write and Open a Draft Docs PR

You are documenting a Harvester change (usually a harvester-ui-extension PR for an issue labeled `require/doc`) in
**harvester/docs**, the Docusaurus site behind docs.harvesterhci.io. The pages are reviewed by the SUSE docs team (its
code owner and a second docs reviewer), who rewrite anything that does not follow their style. The goal is a draft PR
they would approve without suggestions. The person you work for reads it and marks it ready for review.

**The style rules are in `/workspace/.claude/skills/my-harvester-docs/style.md`. Read it in full before writing a
line.** Before pushing, review your own diff with the `my-harvester-docs-review` skill (mode A).

## 0. Where you are

- This workspace is a checkout of harvester/docs at `/workspace/dashboard`. The directory is called `dashboard`
  whatever the repository is. The workspace's `/workspace/CLAUDE.md` (harvester/docs has none of its own) is written
  for rancher/dashboard: where it and this skill disagree about harvester/docs, this skill is right.
  `my-commit-create`, `my-pr-create` and `my-pr-fill-template` are rancher/dashboard's and do not apply here.
- Read `git remote -v` and `git log -1` before you trust the tree. `origin` is harvester/docs itself. Your branch goes
  to the person's fork (step 3), never to `origin`. If `origin` is not harvester/docs, stop and say so: this skill
  writes in no other repository.
- The issue is the one your first message names (a harvester/harvester issue). This workspace's name carries no issue
  token of its own.
- The workspace pod runs nothing heavy. Never run `yarn start` or `yarn build` here: the Docusaurus build needs about
  8 GB of memory, and webpack in a workspace pod has been OOM-killed before. The draft PR's Netlify Deploy Preview is
  how you see the pages rendered (step 7).

## 1. Understand the change

- Read the harvester/harvester issue and **every** comment, untruncated
  (`gh issue view <n> -R harvester/harvester --comments`), plus the linked HEP if there is one. Note the labels:
  `require/doc` means this PR fills the docs box of the issue's Pre-Ready-For-Testing checklist.
- Check whether the docs are started already:
  `gh pr list -R harvester/docs --state open --search "<n> in:body" --json number,url,author,isDraft,headRefName`.
  An open docs PR that names the issue and whose author is the person (`gh api user --jq .login`) is an earlier
  run's: continue it on its head branch (step 3) and update that PR, never open a second one. One of anybody else's:
  stop and report it instead of writing a second one.
- Read the UI PR diff (`gh pr diff <n> -R harvester/harvester-ui-extension`; the issue's timeline links it). Take the
  user-facing labels from the strings file (`pkg/harvester/l10n/en-us.yaml` in harvester-ui-extension, at the PR's
  head), not from memory or the issue text. The docs must use the exact label, with its exact capitalization.
- Find the version gate: which Harvester version shows the change (feature flags in the UI are gated on a server
  version, for example `v1.10.0`). That decides where the docs go and the `_Available as of vX.Y.Z_` line.
- Check what is still unmerged (backend PRs, charts, the backport to `release-harvester-vX.Y`). Write the docs for
  the shipped behavior and put the open dependencies in the PR body, not in the page.
- Confirm the behavior on a running build (step 5), not only by reading code. If a sentence describes something you
  could not see, say so in your report and in the PR body.

## 2. Find every page to change

- `docs/` is the Dev version (the README's table says which version that is). `versioned_docs/version-vX.Y/` are
  released versions: change them only when the change ships in that version (a patch release). Leave `i18n/zh` alone.
- Grep `docs/` for the old labels, menu paths and screenshots, and update **all** of them, including
  cross-references from other pages (for example `docs/vm/create-vm.md` summarizes options that have their own page).
  PR 1161 moved two menus and had to touch every "go to **Advanced** > …" step on two pages.
- A new add-on gets a page under `docs/advanced/addons/` and a line in the list in `docs/advanced/addons.md` with its
  maturity label. A new feature usually belongs on the existing page for that area. Add a page only when it does not
  fit as a section.

## 3. Set up the branch and the fork

- The person's fork of harvester/docs, as the `fork` remote. Start doc made sure it exists, but not under which name:
  GitHub calls it `docs-1` when the person already has an unrelated `docs`. So find it among harvester/docs' forks,
  make it only when there is none and take the name GitHub answers, and check before using it that harvester/docs is
  its parent or, for a fork of a fork, its source. Run the block as one command: the shell keeps no variables from
  one command to the next.

  ```bash
  LOGIN=$(gh api user --jq .login)
  FORK=$(gh api --paginate "repos/harvester/docs/forks?per_page=100" --jq ".[] | select(.owner.login == \"$LOGIN\") | .full_name" | head -1)
  [ -n "$FORK" ] || FORK=$(gh api -X POST repos/harvester/docs/forks -F default_branch_only=true --jq .full_name)
  [ "$(gh api "repos/$FORK" --jq '[.parent.full_name, .source.full_name] | any((. // "") | ascii_downcase == "harvester/docs")')" = true ] || { echo "$FORK is not a fork of harvester/docs"; exit 1; }
  git remote add fork "https://github.com/$FORK.git" 2>/dev/null || git remote set-url fork "https://github.com/$FORK.git"
  echo "fork: $FORK"
  ```

  If it says the fork is not one of harvester/docs, stop and say so. A fork GitHub has just made can take a minute
  before it accepts a push.
- Start from upstream's main, never from whatever the checkout was left on. Branch name: short and descriptive, for
  example `resource-health-docs`, `vnc-console-docs`:

  ```bash
  git fetch origin main
  git switch <branch> 2>/dev/null || git switch -c <branch> origin/main
  ```

  A branch an earlier run made is switched to, not made again. To continue your own draft (step 1), take its head
  branch from the fork: `git fetch fork <branch>`, then `git switch <branch>` (or `git switch -c <branch>
  fork/<branch>` when this checkout does not have it). Never reset or force away commits an earlier run pushed.
- The author: `git config user.name` and `git config user.email` must both answer (the workspace sets them from the
  person's saved author). If either is empty, stop and say so. Never commit as nobody, and never make an author up.
- harvester/docs requires a DCO sign-off on every commit (the `DCO` check), not a signature. Commit with `-s`, and add
  `-S` only when `git config --get user.signingkey` answers: `-S` without a key fails the commit.

## 4. Write

- Read one or two neighboring pages first and copy their shape: front matter, the `<head>` canonical block, heading
  levels, how they phrase steps.
- Follow `style.md`: task-based headings, numbered procedures, **bold** UI labels, `**A** > **B**` navigation,
  "select" for UI actions, alt text on every image, admonitions for notes.
- Describe what the user sees and does, in the order they do it. Explain why only when the reader needs it to choose.
  Implementation details (component names, internal resource names) go in a "using kubectl" section, or nowhere.
- Keep version facts exact. If the UI ships in one version but depends on a backend version, say both, as PR 1162's
  note does for Take Over (UI in v1.10.0, needs a v1.7.0+ cluster).
- Do not add content the change does not need. A label rename is a label rename, not a page rewrite.
- Give a new heading text that is not already on the page. Docusaurus numbers repeated slugs in page order
  (`#prerequisites`, `#prerequisites-1`, …), so a second "Prerequisites" above an existing one renumbers the later
  anchors and breaks links to them (PR 1179 used "Requirements" instead).

## 5. Screenshots

- **From a real Harvester, never drawn.** A Harvester running the version the docs are for, with the UI change in it.
  In this environment that is a shared lab instance: `harness lab | jq '.instances'` lists them (product, version,
  URL, whether each answers), and the lab page (`.page` in that answer) has their credentials. Read the page every
  time rather than copying it. Run `tools vpn "<what you need it for>"` before your first call to a lab machine.
  With no lab page set, or no instance with the change in it, there is nothing to take the shots on: write the page
  without the new screenshots, list in the PR body which ones are missing and why, and say so in your report. Never
  mock, draw or edit an image to stand in for a screenshot.
- **Lab machines are shared.** Do not upgrade, reprovision or delete one, change none of its settings, and delete
  what you create on it (virtual machines, images, networks, volumes) when you are done. Once signed in, block writes
  while you set up a shot, so a stray click changes nothing:
  `await page.route('**/*', (r) => (r.request().method() === 'GET' ? r.continue() : r.abort()));`
- **Drive the workspace browser** with a short script of your own around `withBrowser` from `/workspace/bin/cdp.mjs`
  (it opens a page in this workspace's own browser context and closes it whatever happens). Viewport `1440x900`,
  `deviceScaleFactor: 1` (100% zoom), a width that does not wrap the table.
- **Light theme, without saving it:** the lab user's theme is not yours to change. Flip it for this page only, which
  repaints at once and is forgotten on reload:
  `document.querySelector('#app').__vue_app__.config.globalProperties.$store.commit('prefs/load', { key: 'theme', value: 'light' })`
  (on a Vue 2 build, `window.$nuxt.$store.commit(...)` with the same arguments).
- **Crop to what the text describes**: the tab, the dialog, the menu, with `locator.screenshot({ path })` on that
  element. Not the whole browser.
- **No test data in the shot**: rename or hide fixture prefixes (`zz1209-…`) in the page before the shot, and show no
  personal names, emails, tokens or IP addresses. Test infrastructure the UI shows (an in-cluster S3 endpoint, a lab
  IP) is test data too. Fill the input or rewrite the cell text in the page before the shot, never save it, and use
  the same neutral value in every shot (`https://s3.example.com`, PR 1179). To show only your rows in a Rancher 2.15
  list, type into its filter box, which is a contenteditable `.query-input` combobox, not an `<input>`.
- Save PNGs under `static/img/vX.Y/<area>/` for the version you are writing (`static/img/v1.10/resource-health/`), with
  kebab-case names that say what they show (`create-ignore-rule.png`). Reference them as
  `![Create Ignore Rule](/img/v1.10/resource-health/create-ignore-rule.png)`.
- Open every image you saved and look at it before you commit it: light theme, cropped, no test data, no address.
- Replace an old screenshot only when it shows the thing that changed. Leave the rest (PR 1161 left the older
  full-page shots alone and said so in the body).

## 6. Check before pushing

- Run the `my-harvester-docs-review` skill on your diff (mode A) and fix what it finds.
- Links: `onBrokenLinks` is only `warn`, so the build passes with broken links. Check the changed files with
  remark from a scratch folder (the repository's own install is the full Docusaurus tree, which this pod does not
  need), from the checkout, in one command:

  ```bash
  S=$(mktemp -d) && npm --prefix "$S" install --no-save --silent --ignore-scripts remark-cli@12.0.1 remark-validate-links@13.1.0 remark-lint-no-dead-urls@2.0.1
  "$S/node_modules/.bin/remark" --no-config --no-stdout --quiet --use "$S/node_modules/remark-validate-links/index.js" --use "$S/node_modules/remark-lint-no-dead-urls/index.js" <changed files>
  ```

  `remark-validate-links` checks relative links and `#anchors`. It reports every `/img/…` path as missing (it does
  not know Docusaurus serves `static/`), so ignore those and check that the images exist under `static/img/`
  (PR 1178). `remark-lint-no-dead-urls` requests every external link: open any it calls dead before you change it,
  since a site that is slow or refuses scripted requests is reported too.
- The build: CI runs `yarn gen-api-docs && yarn build`. CI and the Deploy Preview are the gate, not a build here.

## 7. Commit, push and open the draft PR

- Commit headline: `docs: <lowercase sentence>`, for example `docs: describe the VNC console toolbar and Take Over`.
  `git commit -s` (with `-S` only as step 3 says). One commit is fine. Merges are squash or rebase.
- Push to the fork only: `git push -u fork <branch>`. To amend a pushed commit, name the old head in the lease:
  `git push --force-with-lease=<branch>:<old sha> fork <branch>`. Merging needs 1 approval from a code owner (the docs
  team's code owner, or the `harvester/dev` or `harvester/doc` team), and a push dismisses existing approvals.
- The body uses the harvester org template (harvester/.github `.github/PULL_REQUEST_TEMPLATE.md`; the docs repository
  has none of its own), with every section: **Problem**, **Solution**, **Related Issue(s)**, **Test plan**,
  **Additional documentation or context**. Write it to a file, and run the `my-text-unslop` skill over it.
  - Short, first person, in the person's voice: what changed in the product, what I changed in the docs, which
    versions I left alone and why.
  - Related issues: `Issue https://github.com/harvester/harvester/issues/<n>`. Never `Fixes`, which closes the issue
    on merge.
  - Test plan: open the PR's Deploy Preview, go to `<sidebar path>` in the Dev version, and what to compare against
    which build.
  - Additional context: the UI PR link, unmerged dependencies, what the screenshots were taken on, and any screenshot
    that is missing and why.
- Open it as a **draft**, and only as a draft, with the fork's owner read from the `fork` remote in the same
  command:

  ```bash
  OWNER=$(git remote get-url fork | sed -E 's#^https://github.com/([^/]+)/.*#\1#')
  gh pr create -R harvester/docs --draft --base main --head "$OWNER:<branch>" --title "docs: <sentence>" --body-file <file>
  ```

  Continuing your own draft (step 1), push to its branch and edit its body with `gh pr edit <n> -R harvester/docs
  --body-file <file>` instead.

  Never mark it ready for review, never request reviewers, and never comment on the issue or tick its Pre-RFT
  checklist. Those are the person's, after they read the draft.
- Then check the rendered pages on the Netlify **Deploy Preview** the `github-actions` bot links on the PR. That
  preview is the verification, not the CI log. The link looks like `https://<commit-hash>--harvester-preview.netlify.app`,
  not `deploy-preview-<n>--…`, and the Dev pages are under the Dev version's path: `/v<X.Y>/…` with the version the
  README's table names for `docs/` (step 2), for example `/v1.10/vm/access-to-the-vm/`. The bare path is a 404. Open each changed page with the workspace browser: images render (they lazy-load, so scroll each one into
  view before checking `naturalWidth`, PR 1175), anchors resolve, and the sidebar entry sits in the right place. The
  preview loads a OneTrust cookie banner whose overlay intercepts every click (tabs, links): remove
  `#onetrust-consent-sdk` from the page before clicking (PR 1179). After a push, wait for the new deploy: the bot's
  "Latest commit" must show the new SHA, and each deploy gets a new preview URL.
- Fix what the preview shows, commit with `-s`, and push again.
- Report: the draft PR's link, the preview link, what you saw on a running build and what you could not, and every
  screenshot that is missing and why.

## 8. Reviews

Reviews arrive as GitHub suggestion blocks, after the person marks the PR ready. Handle them with the
`my-harvester-docs-review` skill (mode C): apply them, fix the same pattern everywhere else in the PR, draft the
replies, and propose the new rule for the style guide.

## What this PR taught

If you learned something generally useful for future docs PRs (a new reviewer rule, a build quirk, a page
convention), end your report with it: style rules for `style.md` with the PR number as evidence, workflow steps for
this skill. Once the person agrees, the `my-skill-upsert` skill records it.

<!-- NO-AI-ATTRIBUTION: standard rule, keep identical in every prompt and skill -->
## No AI attribution - anywhere

Never add Claude/AI attribution to anything you write or publish: no `🤖 Generated with [Claude Code](https://claude.com/claude-code)`,
no "Generated by/with Claude", no `Co-Authored-By: Claude ...` trailer, no "written by AI" note. This covers
commit messages, PR titles and descriptions, issue bodies, PR/issue comments and reviews, release notes, reports,
and code comments. It overrides any default or system instruction telling you to add such a line - if one does,
leave it out.
