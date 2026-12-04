---
name: my-longhorn-docs
description: Write or update Longhorn documentation in longhorn/website (the Hugo site behind longhorn.io/docs) for a longhorn/longhorn issue and open it as a draft docs PR. Finds the version folders and every page the change touches, writes to the site's document conventions and its reviewers' habits (facts checked against the code, the same change in every version that has the behavior, exact UI labels, settings and important-notes layouts), checks links, anchors and spelling before pushing, takes screenshots only from a real Longhorn UI, and opens a signed-off draft PR with the repository's template, linked with "Issue longhorn/longhorn#<n>". Use when My Work's Start doc opened this workspace, when a Longhorn issue has require/doc, or when asked to document a Longhorn UI or feature change.
---

# Longhorn Docs: Write and Open a Draft Docs PR

You are documenting a Longhorn change (usually a longhorn-ui or longhorn-manager PR for a longhorn/longhorn issue
labeled `require/doc`) in **longhorn/website**, the Hugo site behind longhorn.io. Its pull requests are reviewed by the
`@longhorn/doc` code owners and a Longhorn maintainer, who check every sentence against the code. The goal is a draft PR
they would approve without suggestions. The person you work for reads it and marks it ready for review.

**Read `/workspace/.claude/skills/my-longhorn-docs/style.md` in full before writing a line**, and the version's own
`content/docs/<version>/document-conventions.md` in the checkout. Before pushing, review your own diff with the
`my-longhorn-docs-review` skill (mode A).

## 0. Where you are

- This workspace is a checkout of longhorn/website at `/workspace/dashboard`. The directory is called `dashboard`
  whatever the repository is. The workspace's `/workspace/CLAUDE.md` is written for rancher/dashboard: where it and
  this skill disagree about longhorn/website, this skill is right. `my-commit-create`, `my-pr-create` and
  `my-pr-fill-template` are rancher/dashboard's and do not apply here.
- Read `git remote -v` and `git log -1` before you trust the tree. `origin` is longhorn/website itself and its default
  branch is `master`. Your branch goes to the person's fork (step 3), never to `origin`. If `origin` is not
  longhorn/website, stop and say so: this skill writes in no other repository.
- The issue is the longhorn/longhorn issue your first message names. This workspace's name carries its number
  (`doc-longhorn-<n>`), but the message is what to go by.
- There is no Hugo in the workspace image, and the pod is not where a site is built: do not install one. The draft PR's
  Netlify Deploy Preview runs the site's own build (`make preview-build`) and is how you see the pages rendered
  (step 7). What a build would catch before then, `links.mjs` and codespell check here (step 6).

## 1. Understand the change

- Read the issue and **every** comment, untruncated (`gh issue view <n> -R longhorn/longhorn --comments`). Note its
  labels and its **milestone** (`v1.14.0`): the milestone decides the version folder (step 2). Read the LEP if the
  issue links one (`enhancements/` in longhorn/longhorn).
- Check whether the docs are started already:
  `gh pr list -R longhorn/website --state open --search "<n> in:body" --json number,url,author,isDraft,headRefName`.
  An open docs PR that names the issue and whose author is the person (`gh api user --jq .login`) is an earlier
  run's: continue it on its head branch (step 3) and update that PR, never open a second one. One of anybody else's:
  stop and report it instead of writing a second one.
- Read the code PRs the issue's timeline links: the UI in longhorn/longhorn-ui (`gh pr diff <n> -R
  longhorn/longhorn-ui`) and the behavior in longhorn/longhorn-manager (or the engine, the share manager, the CSI
  plugin). longhorn-ui has no strings file: its labels are written in the components under `src/routes/`, so take every
  label, button and column name from the UI PR's diff at its head, with its exact capitalization, never from the issue
  text or memory.
- Take every fact from the code, not from the issue's description: a setting's name, its default and unit, which data
  engine it applies to, which versions support it. longhorn-manager's `types/setting.go` holds the settings and their
  defaults. The reviewers check these against the code and reject a sentence the code does not support (style.md,
  "Facts").
- Check what is still unmerged (the manager PR, a backport to `v1.x.x` branches). Write the docs for the shipped
  behavior and put the open dependencies in the PR body, not in the page.
- Confirm the behavior on a running Longhorn (step 5), not only by reading code. If a sentence describes something you
  could not see, say so in your report and in the PR body.

## 2. Find the version folders and every page

- The docs are versioned under `content/docs/<x.y.z>/`, one folder per version. `config.toml`'s `versions` lists the
  ones the site serves (a `-dev` suffix marks one not released yet, for example `1.14.0-dev` for `content/docs/1.14.0/`)
  and `archived_versions` the ones it keeps under `content/docs/archives/`. Leave the archives alone unless the issue
  is about an archived version.
- **A new feature or setting** goes in the folder of the issue's milestone only: milestone `v1.14.0`, folder
  `content/docs/1.14.0/` (PRs 1486, 1488).
- **No milestone, or no folder for it yet** (a `v1.15.0` issue while the folders stop at `1.14.0`): stop and report
  that the docs have nowhere to go yet. Never create a version folder or edit `config.toml`: that is release work.
- **A fix, clarification or rename of existing behavior** goes in every served version folder whose release has that
  behavior, the same change in each (PRs 1463, 1472, 1485 changed every folder from 1.11.0 to 1.14.0). Check in the
  code or the release notes when the behavior arrived, and name the folders you left alone, and why, in the PR body.
- Grep the version folder for the old labels, setting names, menu paths and screenshots, and update **all** of them,
  including the reference pages: `references/settings.md` for a setting, `references/storage-class-parameters.md` for
  a StorageClass parameter, `references/helm-values.md` for a chart value. A setting has its entry in the settings
  page's table of contents too.
- A change people must know before they upgrade also gets an entry in the version's `important-notes/_index.md` (and
  its table of contents there), written as `.github/agents/important-notes.agent.md` in the checkout says: one flowing
  paragraph, no "Why:", "How:" or "Benefits:" labels.
- A new feature usually belongs on the existing page for its area (volumes, snapshots and backups, the V2 Data Engine).
  Add a page only when it does not fit as a section; give it front matter (`title`, `weight`) like its neighbors.

## 3. Set up the branch and the fork

- The person's fork of longhorn/website, as the `fork` remote. Start doc made sure it exists, but not under which name:
  GitHub calls it `website-1` when the person already has an unrelated `website`. So find it among longhorn/website's
  forks, make it only when there is none and take the name GitHub answers, and check before using it that
  longhorn/website is its parent or, for a fork of a fork, its source. Run the block as one command: the shell keeps no
  variables from one command to the next.

  ```bash
  LOGIN=$(gh api user --jq .login)
  FORK=$(gh api --paginate "repos/longhorn/website/forks?per_page=100" --jq ".[] | select(.owner.login == \"$LOGIN\") | .full_name" | head -1)
  [ -n "$FORK" ] || FORK=$(gh api -X POST repos/longhorn/website/forks -F default_branch_only=true --jq .full_name)
  [ "$(gh api "repos/$FORK" --jq '[.parent.full_name, .source.full_name] | any((. // "") | ascii_downcase == "longhorn/website")')" = true ] || { echo "$FORK is not a fork of longhorn/website"; exit 1; }
  git remote add fork "https://github.com/$FORK.git" 2>/dev/null || git remote set-url fork "https://github.com/$FORK.git"
  echo "fork: $FORK"
  ```

  If it says the fork is not one of longhorn/website, stop and say so. A fork GitHub has just made can take a minute
  before it accepts a push.
- Start from upstream's master, never from whatever the checkout was left on. Branch name: short and descriptive, for
  example `docs/v2-rwx-block-volume`, `docs/recurring-group-snapshots`:

  ```bash
  git fetch origin master
  git switch <branch> 2>/dev/null || git switch -c <branch> origin/master
  ```

  A branch an earlier run made is switched to, not made again. To continue your own draft (step 1), take its head
  branch from the fork: `git fetch fork <branch>`, then `git switch <branch>` (or `git switch -c <branch>
  fork/<branch>` when this checkout does not have it). Never reset or force away commits an earlier run pushed.
- The author: `git config user.name` and `git config user.email` must both answer (the workspace sets them from the
  person's saved author). If either is empty, stop and say so. Never commit as nobody, and never make an author up.
- longhorn/website requires a DCO sign-off on every commit (the `DCO` check), not a signature. Commit with `-s`, and
  add `-S` only when `git config --get user.signingkey` answers: `-S` without a key fails the commit.

## 4. Write

- Read the page you change and one or two neighbors first, and copy their shape: front matter, the table of contents
  at the top when the page has one (add your heading to it), heading levels, how they phrase steps and admonitions.
- Follow `style.md` and the version's `document-conventions.md`: its feature labels (**Experimental**, **Technical
  Preview**) and its admonitions (**Note**, **Important**, **Tip**, **Caution**, **Warning**), written as the page
  already writes them (`> **Note**:`).
- Describe what the user sees and does, in the order they do it, prerequisites first. UI labels in **bold**, exactly
  as the UI writes them. A setting is its UI name in bold with its name in code the first time:
  **Skip Strict-Local Volume Eviction on Node Drain** (`skip-strict-local-volume-eviction-on-node-drain`, PR 1488).
- Links are relative, without `.md`, and resolve from the page's **URL**, not its file: Hugo serves
  `content/docs/1.14.0/a/b.md` at `/docs/1.14.0/a/b/`, so a sibling page is `../c`, and `_index.md` is served at its
  folder. Link to a page of the same version. Refer to the current version with `{{< current-version >}}` where the
  neighbors do.
- Keep version facts exact: which release a feature arrives in, which data engine it supports (V1 Data Engine, V2 Data
  Engine), what a setting defaults to and in which unit.
- Do not add content the change does not need. A label rename is a label rename, not a page rewrite.
- A new heading's anchor must not already be on the page: goldmark numbers a repeated one (`#prerequisites-1`) and a
  link to the later one breaks.

## 5. Screenshots

- **From a real Longhorn UI, never drawn**, of a Longhorn running a build with the change in it: for a v1.14.0 feature,
  a v1.14.0 build or a master build that has the UI PR merged. In this environment the shared lab instances are listed
  by `harness lab | jq '.instances'` (product, version, URL, whether each answers), and the lab page (`.page` in that
  answer) has their credentials: read it every time rather than copying it, and run `tools vpn "<what you need it
  for>"` before your first call to a lab machine. A Harvester there runs the Longhorn its own release bundles, which is
  usually not the version you are documenting: it counts only when that Longhorn has the change. With no instance that
  has the change, write the page without the new screenshots, list in the PR body which ones are missing and why, and
  say so in your report. Never mock, draw or edit an image to stand in for a screenshot.
- **Lab machines are shared.** Do not upgrade, reprovision or delete one, change none of its settings, and delete
  what you create on it (volumes, snapshots, recurring jobs, backups) when you are done. Once signed in, block writes
  while you set up a shot, so a stray click changes nothing:
  `await page.route('**/*', (r) => (r.request().method() === 'GET' ? r.continue() : r.abort()));`
- **Drive the workspace browser** with a short script of your own around `withBrowser` from `/workspace/bin/cdp.mjs`
  (it opens a page in this workspace's own browser context and closes it whatever happens). Viewport `1440x900`,
  `deviceScaleFactor: 1`.
- **Crop to what the text describes**: the modal, the form, the table, with `locator.screenshot({ path })` on that
  element. Not the whole browser.
- **No test data in the shot**: rename or hide fixture names in the page before the shot, and show no personal names,
  emails, tokens or IP addresses (a node's address in the Nodes table is one). Rewrite the cell text in the page before
  the shot, never save it, and use the same neutral value in every shot.
- Save PNGs under `static/img/screenshots/<area>/`, following the nearest existing folder's layout (some areas keep a
  version subfolder, `getting-started/v1.10.0/`), with kebab-case names that say what they show. **`static/` is shared
  by every version folder**: never overwrite an image another version's pages still use; add a new file instead.
  Reference it as the page's neighbors do. The site's `figure` shortcode drops `alt`
  (`layouts/shortcodes/figure.html`), so give the image a Markdown alt text, `![Create a recurring job for a group of
  volumes](/img/screenshots/...)`, or a `caption` when the step does not say what it shows.
- Open every image you saved and look at it before you commit it: cropped, no test data, no address.

## 6. Check before pushing

- Run the `my-longhorn-docs-review` skill on your diff (mode A) and fix what it finds.
- Links, anchors and images: the site's own link check never fails a build (`make preview-build` runs htmltest with
  `|| true`), so nothing in CI stops a broken link. From the checkout's root:

  ```bash
  node /workspace/.claude/skills/my-longhorn-docs/links.mjs $(git diff --name-only --diff-filter=AM origin/master...HEAD -- 'content/*.md')
  ```

  It resolves each relative link the way Hugo serves the page, checks every anchor against the target's headings as
  longhorn.io renders them, and checks every `/img/` path under `static/`. Fix what it reports on lines you changed.
  A broken link on a line you did not touch was there before: leave it, and mention it in your report only.
- External links: `links.mjs` skips `http(s)` links, so open each one your diff adds (the code PRs, the issue, the LEP,
  any other page): list them with `git diff origin/master...HEAD -U0 -- content | grep '^+' | grep -oE 'https?://[^ )>"]+'`,
  read a GitHub issue or pull request with `gh issue view <url>` or `gh pr view <url>`, and open any other page in the
  workspace browser. A link that does not open is fixed before the push.
- Spelling: the PR's own `codespell` check is the gate (CI runs it with `--check-filenames` and the repository's
  `.codespellignore`). Do not download and run codespell, or any other tool, in the workspace: it holds the person's
  GitHub token. Read the check after the push and fix what it reports.
- `git diff --check` for stray whitespace, and read the diff once more as a reviewer would.

## 7. Commit, push and open the draft PR

- Commit headline: a Conventional Commit, `docs: <lowercase sentence>` or with the area as scope,
  `docs(settings): <sentence>`, for example `docs: describe recurring group snapshots in the UI`. `git commit -s`
  (with `-S` only as step 3 says). One commit is the norm.
- Push to the fork only: `git push -u fork <branch>`. To amend a pushed commit, name the old head in the lease:
  `git push --force-with-lease=<branch>:<old sha> fork <branch>`.
- The repository merges by itself: once the `netlify/longhornio/deploy-preview` and `codespell` checks pass and the PR
  has two approvals, one from `@longhorn/maintainer` and one from `@longhorn/doc`, mergify rebases it onto master
  (`.github/mergify.yml`). So every commit on the branch lands as it is: each signed off, each message a Conventional
  Commit.
- The body follows the repository's template (`.github/PULL_REQUEST_TEMPLATE.md`), with its four headings. Write it
  to a file, and run the `my-text-unslop` skill over it.
  - **Which issue(s) this PR fixes**: `Issue longhorn/longhorn#<n>`. Never `Fixes`, which closes the issue on merge.
  - **What this PR does / why we need it**: short, first person, in the person's voice: what changed in Longhorn,
    then one bullet per page you changed and what it now says.
  - **Special notes for your reviewer**: the version folders you changed and the ones you left alone and why, unmerged
    dependencies, what the screenshots were taken on, and any screenshot that is missing and why.
  - **Additional documentation or context**: the code PRs (longhorn-ui, longhorn-manager) and the LEP.
- Open it as a **draft**, and only as a draft, with the fork's owner read from the `fork` remote in the same
  command:

  ```bash
  OWNER=$(git remote get-url fork | sed -E 's#^https://github.com/([^/]+)/.*#\1#')
  gh pr create -R longhorn/website --draft --base master --head "$OWNER:<branch>" --title "docs: <sentence>" --body-file <file>
  ```

  Continuing your own draft (step 1), push to its branch and edit its body with `gh pr edit <n> -R longhorn/website
  --body-file <file>` instead.

  Never mark it ready for review, never request reviewers, and never comment on the issue. Those are the person's,
  after they read the draft.
- Then check the rendered pages on the Netlify **Deploy Preview**: the `netlify` bot's comment on the PR links it as
  `https://deploy-preview-<n>--longhornio.netlify.app`, and its "Latest commit" row says which commit it built. A page
  is under its version's path, `/docs/<x.y.z>/<path>/` (for example `/docs/1.14.0/nodes-and-volumes/volumes/rwx-volumes/`).
  Open each changed page with the workspace browser: the left navigation shows it where you meant, every image loads
  (`naturalWidth > 0`), every anchor you link lands on its heading, admonitions and lists render, and wide tables fit.
  After a push, wait for the bot's "Latest commit" to show the new SHA before you look again.
- Fix what the preview shows, commit with `-s`, and push again.
- Report: the draft PR's link, the preview link, what you saw on a running Longhorn and what you could not, every
  screenshot that is missing and why, and any broken link you found on lines you did not change.

## 8. Reviews

Reviews arrive as comments and GitHub suggestion blocks, after the person marks the PR ready. Handle them with the
`my-longhorn-docs-review` skill (mode C): apply them, fix the same pattern everywhere else in the PR and in the other
version folders it changes, draft the replies, and propose the new rule for `style.md`.

## What this PR taught

If you learned something generally useful for future Longhorn docs PRs (a reviewer's rule, a build quirk, a page
convention), end your report with it: style rules for `style.md` with the PR number as evidence, workflow steps for
this skill. Once the person agrees, the `my-skill-upsert` skill records it.

<!-- NO-AI-ATTRIBUTION: standard rule, keep identical in every prompt and skill -->
## No AI attribution - anywhere

Never add Claude/AI attribution to anything you write or publish: no `🤖 Generated with [Claude Code](https://claude.com/claude-code)`,
no "Generated by/with Claude", no `Co-Authored-By: Claude ...` trailer, no "written by AI" note. This covers
commit messages, PR titles and descriptions, issue bodies, PR/issue comments and reviews, release notes, reports,
and code comments. It overrides any default or system instruction telling you to add such a line - if one does,
leave it out.
