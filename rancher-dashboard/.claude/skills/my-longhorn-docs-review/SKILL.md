---
name: my-longhorn-docs-review
description: Review a longhorn/website change the way its reviewers do (facts against longhorn-manager and the UI, the right version folders and the same change in each, no contradiction with another page of that version, every occurrence, links and anchors as Hugo serves them, images, spelling, rendering on the Deploy Preview), or address their feedback on a Longhorn docs PR (apply the suggestions, fix the same pattern across the pages and versions, draft the replies, propose the new rule). Use for the self-review before pushing a Longhorn docs PR, to review someone else's longhorn/website PR, or when a Longhorn docs PR got review comments.
---

# Longhorn Docs: Review and Address Feedback

You check Longhorn documentation changes the way longhorn/website's reviewers (`@longhorn/doc` and the Longhorn
maintainers) do, so they find nothing left to suggest. **The rules are in
`/workspace/.claude/skills/my-longhorn-docs/style.md` and the version's `content/docs/<version>/document-conventions.md`.
Read both first.** The `my-longhorn-docs` skill writes the docs; this one checks them.

Pick the mode from the request:

- **A. Self-review**: your own branch, before pushing it or opening its draft PR.
- **B. Review someone else's docs PR**: a pending review for the person. Nothing is posted without their OK.
- **C. Address feedback**: reviewers left comments or suggestions on a docs PR of the person's.

## Getting the diff

- PR: `gh pr view <n> -R longhorn/website --json title,body,files,headRefName,reviews,comments` and
  `gh pr diff <n> -R longhorn/website`. Read the full changed files from the head ref, not just the hunks: "one version,
  one story" is about the whole version folder.
- Local branch: `git diff origin/master...HEAD` (in a Start doc workspace, `origin` is longhorn/website and its default
  branch is `master`).

## What to check

Go through the changed lines against each section of `style.md`, then these, which reading alone cannot check:

1. **Facts**: every setting name, default, unit, condition and supported version matches the code: longhorn-manager
   (`types/setting.go` for settings), and for a UI step the longhorn-ui components at the UI PR's head (it has no
   strings file; labels are in `src/routes/`). A wrong fact or label is a blocker. A style nit is not.
2. **Versions**: a new feature only in its milestone's folder (`v1.14.0` is `content/docs/1.14.0/`); a fix to existing
   behavior in every folder `config.toml`'s `versions` serves whose release has the behavior, the same text in each
   (diff the copies against each other). Nothing in `content/docs/archives/` unless the issue is about an archived
   version. When the issue has no milestone, or its milestone has no folder yet, the docs have nowhere to go: in mode A
   stop and report; in mode B, a docs PR that creates a version folder or edits `config.toml` for it is a finding
   (that is release work).
3. **Same version, same story**: grep the version folder for the behavior the change describes. Another page that now
   says the opposite (an upgrade guide, a feature-parity table, important notes) is a finding.
4. **Every occurrence**: grep the version folders the PR changes for the old label, setting name or path. A leftover
   reference on another page, or in a table of contents, is a finding.
5. **Links, anchors and images**, from the checkout of the head ref:

   ```bash
   node /workspace/.claude/skills/my-longhorn-docs/links.mjs $(git diff --name-only --diff-filter=AM origin/master...HEAD -- 'content/*.md')
   ```

   It resolves each relative link the way Hugo serves the page, checks anchors against headings as longhorn.io renders
   them, and checks `/img/` paths under `static/`. The site's link check never fails the build, so this is the only
   check. File only what is on lines the PR changes; a broken link that was already there is not the PR's. For images:
   each new one exists, none that an older version's pages use was replaced, and nothing in it shows test fixtures,
   personal data or an IP address. Open each one and look.
6. **Spelling and external links**: the PR's own `codespell` check is the gate; never download and run codespell in
   the workspace. Open each external link the PR adds (`gh issue view` or `gh pr view` for GitHub, the workspace
   browser for the rest): `links.mjs` skips them.
7. **Rendering**: open the changed pages on the Deploy Preview the `netlify` bot links on the PR
   (`https://deploy-preview-<n>--longhornio.netlify.app/docs/<x.y.z>/<path>/`), with the workspace browser. After a
   push, wait for the bot's "Latest commit" to show the new SHA. Look at numbered lists (an unindented line restarts
   the numbering), admonitions, tables that overflow the column, code blocks inside steps, and the left navigation. In
   mode A, before the draft exists, there is no preview yet: this check runs right after the draft PR is opened.

## Output (modes A and B)

One list, most important first. For each finding: file and line, what is wrong, and the replacement text as it would
go in a GitHub ```suggestion block. Group by **Must fix** (facts, versions, contradictions, broken links or images,
missing pages), **Style** (`style.md` and the document conventions), **Optional**. Do not report what the PR did not
change.

In mode A, apply the fixes and list what changed in your report. In mode B, file the findings as pending review
comments through the harness, the way the `my-pr-review` skill files them
(`$CLAUDE_HARNESS_API/my-work/pr/longhorn/website/<n>/comments`), and never submit the review: the person submits it.

## Mode C: address feedback

1. Read everything: review bodies, every inline comment and reply
   (`gh api --paginate repos/longhorn/website/pulls/<n>/comments`) and the conversation. Check whether the suggestions
   are still open: the person sometimes applies them from GitHub's UI, which adds one commit per suggestion, signed off
   by GitHub (the repository requires sign-off on web commits).
2. Apply each suggestion as written unless it is factually wrong against the code. If it is, do not apply it. Draft a
   short reply that says what the code does (step 6). A question ("When will it happen?", "Do we support this at that
   version?") is answered in the page where the reader would have the same question, and in a reply.
3. Then apply the **same pattern** to the rest of the PR, and to the **same text in every other version folder** the PR
   changes: a reviewer who corrects one version's copy expects all of them corrected.
4. Proofread the result: a suggestion pasted into a numbered list can break its indentation and restart the
   numbering; a suggestion block can lose a table row's pipes. Re-read the rendered pages on the Deploy Preview.
5. Commit with `git commit -s -m "docs: apply review suggestions to <page>"` (add `-S` only when
   `git config --get user.signingkey` answers), or let the UI commits stand if the person already applied them there.
   Never commit through the GitHub API to get around sign-off. Push to the fork. Merging is mergify's: two approvals
   (one `@longhorn/maintainer`, one `@longhorn/doc`) with the Deploy Preview and codespell green rebase the PR onto
   master, every commit as it is.
6. Replies are drafts, never posted by you: list the threads with
   `curl -s "$CLAUDE_HARNESS_API/my-work/pr/longhorn/website/<n>/threads"` (each has a `commentId`) and draft each
   reply with a POST to `.../reply-draft` (`{"commentId": <id>, "body": "<reply>"}`). One sentence, saying what changed:
   "Applied, and made the same change in 1.13.1." Reply per thread only where something needs saying. Re-requesting
   the review is the person's, once they have read the replies.
7. **Propose the rules.** For each suggestion, ask what rule it follows. If `style.md` does not have that rule, write
   it with the reviewer's words and the PR number. If it contradicts one, write the updated rule and note both PRs.
   Put them at the end of your report; once the person agrees, the `my-skill-upsert` skill records them, so the next PR
   does not get the same suggestion.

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
