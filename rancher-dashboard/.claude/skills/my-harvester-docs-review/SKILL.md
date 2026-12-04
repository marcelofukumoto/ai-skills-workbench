---
name: my-harvester-docs-review
description: Review a harvester/docs change the way the SUSE docs reviewers do (style, UI labels against the real UI, version folder and labels, every occurrence of a renamed label, images, links and anchors, rendering on the Deploy Preview), or address their feedback on a docs PR (apply the suggestions, fix the same pattern across the page, draft the replies, propose the new rule). Use for the self-review before pushing a docs PR, to review someone else's Harvester docs PR, or when a docs PR got changes requested.
---

# Harvester Docs: Review and Address Feedback

You check Harvester documentation changes the way the SUSE docs reviewers (the docs team's code owner and a second
docs reviewer) do, so they find nothing left to suggest. **The rules are in
`/workspace/.claude/skills/my-harvester-docs/style.md`. Read it in full first.** The `my-harvester-docs` skill writes
the docs; this one checks them.

Pick the mode from the request:

- **A. Self-review**: your own branch, before pushing it or opening its draft PR.
- **B. Review someone else's docs PR**: a pending review for the person. Nothing is posted without their OK.
- **C. Address feedback**: reviewers left comments or suggestions on a docs PR of the person's.

## Getting the diff

- PR: `gh pr view <n> -R harvester/docs --json title,body,files,headRefName,reviews,comments` and
  `gh pr diff <n> -R harvester/docs`. Read the full changed files from the head ref, not just the hunks. A rule like
  "number the steps the same way" or "alt text everywhere" is about the whole page.
- Local branch: `git diff origin/main...HEAD` (in a Start doc workspace, `origin` is harvester/docs).

## What to check

Go through the changed lines against each section of the style guide, then these, which the style guide cannot check
by reading:

1. **Facts**: every UI label, menu path, button and default value matches the UI of the version the page is for.
   Check the strings file of harvester-ui-extension (`pkg/harvester/l10n/en-us.yaml`) or a running build. A wrong
   label is a blocker. A style nit is not.
2. **Version**: the right folder (`docs/` = Dev; `versioned_docs/version-vX.Y/` only for what ships in that version),
   the `_Available as of vX.Y.Z_` line, the feature label (Experimental, Technical Preview, Deprecated) in the title,
   note and add-on list.
3. **Every occurrence**: grep the rest of `docs/` for the old label or path the PR changes. A leftover reference on
   another page is a finding.
4. **Images**: the files exist under `static/img/vX.Y/<area>/`, each has alt text, and nothing in them shows test
   fixtures, personal data, an IP address or the dark theme. Open each one and look.
5. **Links and anchors**: relative `.md` links resolve, `#anchors` match the heading slugs, and external links are
   live. `onBrokenLinks` is only `warn`, so CI will not catch these. Run remark from a scratch folder, from the
   checkout of the head ref, in one command:

   ```bash
   S=$(mktemp -d) && npm --prefix "$S" install --no-save --silent --ignore-scripts remark-cli@12.0.1 remark-validate-links@13.1.0 remark-lint-no-dead-urls@2.0.1
   "$S/node_modules/.bin/remark" --no-config --no-stdout --quiet --use "$S/node_modules/remark-validate-links/index.js" --use "$S/node_modules/remark-lint-no-dead-urls/index.js" <changed files>
   ```

   Ignore the `/img/…` paths it reports (Docusaurus serves them from `static/`) and check the files exist instead.
   Open any external link it calls dead before filing it: a slow site or one that refuses scripted requests is
   reported too.
6. **Rendering**: open the changed pages on the Netlify Deploy Preview the `github-actions` bot links on the PR, with
   the workspace browser. A `docs/` page is served under the Dev version's path, `/v<X.Y>/…` with the version the
   README's table names for `docs/` (for example `<preview>/v1.10/vm/access-to-the-vm/`), and the bare path returns
   404. After a push, wait for the separate **Pull Request Deploy** run: the bot's "Latest
   commit" must show the new SHA, and each deploy gets a new preview URL. Look at lists (indentation breaks numbering
   and images inside steps), admonitions, and tables that overflow the column (PR 1172's four-column table hid its
   last column and became a list). In mode A, before the draft exists, there is no preview yet: this check runs right
   after the draft PR is opened.

## Output (modes A and B)

One list, most important first. For each finding: file and line, what is wrong, and the replacement text as it would
go in a GitHub ```suggestion block. Group by **Must fix** (facts, version, broken links or images, missing pages),
**Style** (the style guide), **Optional**. Do not report what the PR did not change.

In mode A, apply the fixes and list what changed in your report. In mode B, file the findings as pending review
comments through the harness, the way the `my-pr-review` skill files them
(`$CLAUDE_HARNESS_API/my-work/pr/harvester/docs/<n>/comments`), and never submit the review: the person submits it.

## Mode C: address feedback

1. Read everything: review bodies, every inline comment and reply
   (`gh api --paginate repos/harvester/docs/pulls/<n>/comments`) and the conversation. Check whether the suggestions
   are still open. The person sometimes applies them from GitHub's UI, which adds one
   `Apply suggestion from @<reviewer>` commit per suggestion (PR 1172).
2. Apply each suggestion as written unless it is factually wrong. If it is, do not apply it. Draft a short reply
   that explains what the UI does (step 6).
3. Then apply the **same pattern** to the rest of the PR. A reviewer who fixes one empty alt text, one "the name of
   the component" or one list's numbering expects the others fixed too. Check the whole page for each rule the
   suggestions show. If a suggestion is on `docs/`, check whether the same text is in a `versioned_docs` copy the PR
   touches.
4. Proofread the result. Accepted suggestions have broken things before: YAML lost its nesting when re-indented into
   a step (PR 1135, PR 1078), plus stray fence lines, `upgrades.For`, `see, see` and unrendered `{product-name}`
   attributes (PR 1135, PR 1075, PR 1090, PR 1126). Re-read the rendered page on the Deploy Preview.
5. Commit with `git commit -s -m "docs: apply review suggestions to <section>"` (add `-S` only when
   `git config --get user.signingkey` answers), or let the UI commits stand if the person already applied them there.
   Never commit through the GitHub API to get around signing or sign-off. A local commit does not resolve the threads
   the way the UI's **Commit suggestions** does. Push to the fork. The `default` ruleset has
   `dismiss_stale_reviews_on_push`, so a push drops existing approvals (the PR then needs 1 code-owner approval
   again). Say so before pushing to an approved PR.
6. Replies are drafts, never posted by you: list the threads with
   `curl -s "$CLAUDE_HARNESS_API/my-work/pr/harvester/docs/<n>/threads"` (each has a `commentId`) and draft each reply
   with a POST to `.../reply-draft` (`{"commentId": <id>, "body": "<reply>"}`). One sentence: "Thanks, I applied the
   suggestions." Reply per thread only where something needs saying. Re-requesting the review from whoever requested
   changes is the person's, once they have read the replies.
7. **Propose the rules.** For each suggestion, ask what rule it follows. If `style.md` does not have that rule, write
   it with a before → after example and the PR number. If it contradicts one, write the updated rule and note both
   PRs. Put them at the end of your report; once the person agrees, the `my-skill-upsert` skill records them, so the
   next PR does not get the same suggestion.

## What this review taught

If a review taught you a check this skill does not do, end your report with it. Style rules belong in `style.md`.
Once the person agrees, the `my-skill-upsert` skill records it.

<!-- NO-AI-ATTRIBUTION: standard rule, keep identical in every prompt and skill -->
## No AI attribution - anywhere

Never add Claude/AI attribution to anything you write or publish: no `🤖 Generated with [Claude Code](https://claude.com/claude-code)`,
no "Generated by/with Claude", no `Co-Authored-By: Claude ...` trailer, no "written by AI" note. This covers
commit messages, PR titles and descriptions, issue bodies, PR/issue comments and reviews, release notes, reports,
and code comments. It overrides any default or system instruction telling you to add such a line - if one does,
leave it out.
