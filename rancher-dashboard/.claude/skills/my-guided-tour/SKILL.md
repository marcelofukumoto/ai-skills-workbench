---
name: my-guided-tour
description: Make a guided tour of what changed, played by the Workbench's own player over the real page (a spotlight on one thing at a time and a card that says what it is). Write the tour as JSON, prove it in your browser in every order with tour-check.mjs, and save it to this Rancher's tours, where What's new in the Workbench menu plays it. Use when asked for a tour of what the Live build changed compared with the installed version (the Live section's Make a tour of what's new), and for a tour, walkthrough or demo of a feature.
---

A guided tour shows a feature on the real page, with real data, one step at a time: the page is taken where the step
is, the thing the step is about is spotlighted, and a card says what it is. The person presses Next, Back or End tour.
It is how somebody who has never seen the feature learns it, and how a team is shown what changed.

The Workbench plays tours itself, from its menu: **What's new**, in every tab, is the tour of what the installed
version changed; **Current Live changes**, in a Live tab only, is the tour of what the Live build has that the installed
version does not. A tour is **data, not code**: a JSON document
that says, step by step, where to go, what to open, what to point at and what the card says. The player runs only the
actions listed below, and **while a tour plays the page sends no write beyond what opening that page would**: a step
that presses a button that saves is stopped, and its card says so. A workspace page's own visit writes (prepare,
presence, status/refresh, and the seen mark) go as they do for any visit; tour-check.mjs notes them as warnings and
sends none. Tours belong to the Rancher: once saved, everyone on it sees the tour.

## The rules

These came from the reviews of the first tours. Hold every tour to them.

1. **The real page, real data.** Never create, seed or change anything for a tour. If this Rancher has nothing to
   show for a step, leave the step out, or say it in words on another card.
2. **One feature per tour.** Its steps in the order a person would find things. Each step shows one thing.
3. **The story first.** Step 1 has `story: { from, did }` and no target. *Where we come from*: how it was before, and
   who asked for it (read it in the code and its history, never from memory). *What we did*: what this build has. One
   or two short paragraphs each, the last line of each the version ("Workbench 0.3.87605 and before", "Since
   0.3.87606", "Live, 3f2a1c9e"). Put who built it in `credits` (full names of the commits' authors, not reviewers;
   `design` only when a designer is named in the issue or the design).
4. **Additional information last.** A `wide` step with no target: a `- ` list of the facts that matter and have nothing
   to point at (where it is kept, who sees it, limits).
5. **Cards state facts.** Simple, direct English, present tense, one or two short paragraphs. **Bold** what is on the
   screen, with its exact label. No advice ("should", "make sure", "we recommend"), no times, no roadmap ("planned",
   "soon"), no marketing words, no em dashes. Never a customer's name, an email, a token or anything secret.
6. **Size it.** About 20 to 40 seconds per step (`seconds`, never shown): 5 minutes is about 10 to 12 steps.
7. **Leave nothing behind.** Open menus, tabs and sheets; never press what saves, deletes, starts or posts. Give the
   tour an `end` that closes what it opened; the player then takes the person back to where they started.

## The format

```json
{
  "format": 1,
  "id": "snooze-reasons",
  "title": "Snooze with a reason",
  "summary": "One sentence: what the tour shows.",
  "channel": "any",
  "credits": { "dev": ["Full Name"], "design": [] },
  "start": "/dev/c/_/my-work",
  "steps": [
    { "id": "why", "title": "Snooze with a reason", "seconds": 30, "go": "/dev/c/_/my-work",
      "story": { "from": "...\n\nWorkbench 0.3.87603 and before", "did": "...\n\nSince 0.3.87604" } },
    { "id": "menu", "title": "Until it changes", "seconds": 30, "go": "/dev/c/_/my-work",
      "do": [{ "click": "[data-testid=\"next-up-primary-more\"]", "unless": "[data-testid=\"next-up-menu-reason-pick\"]" }],
      "body": "In each card's arrow, under **Snooze until it changes**: ...",
      "target": { "all": ["[data-testid=\"next-up-menu-caption-reasons\"]", "[data-testid=\"next-up-menu-reason-pick\"]"] } },
    { "id": "info", "title": "Additional information", "seconds": 30, "wide": true, "go": "/dev/c/_/my-work",
      "body": "- **Your reasons** are kept in your preferences.\n- ..." }
  ],
  "end": { "do": [{ "click": "[data-testid=\"next-up-primary-more\"][aria-expanded=\"true\"]", "if": "[data-testid=\"next-up-primary-more\"][aria-expanded=\"true\"]" }] }
}
```

| Field | What it is |
|---|---|
| `id` | Lowercase letters, digits and dashes; saving again with the same id replaces the tour |
| `channel` | `any`; `live` for a tour of the Live build (plays only in a Live tab); `stable` for the installed version only |
| `about` | `{ from, to }`: what is compared, for a tour of a change ("0.3.87605 (d13df9e0)", "Live 3f2a1c9e") |
| `go` | A path inside the dashboard (`/dev/c/_/my-work`, `/c/local/explorer`), without `/dashboard` |
| `do` | Up to 12 actions, run in order after `go` |
| `target` | What is spotlighted: one target, or a list of up to 6 (each its own spotlight) |
| `body`, `info` | The card's words, and a box "Additional information" under them. Paragraphs split by a blank line, `- ` lists, `**bold**`, `` `code` ``; nothing else is markup |
| `place: "below"` | The card under the spotlight when it fits there |
| `wide: true` | A wider card (the last step) |
| `end` | `{ go, do }`, run when the tour ends, to put the page back |

**Actions** (each one verb, with an optional `if` or `unless` selector: the action runs only when that is, or is not, on
the page):

| Action | Does |
|---|---|
| `{ "click": target }` | Clicks it (only what opens or shows; never what saves) |
| `{ "hover": target }` | Mouses over it, for a hover card |
| `{ "scroll": target, "to": "top" }` | Scrolls its block so it is at the top (`center`, or nothing: only when out of sight) |
| `{ "wait": "selector" }` | Waits until it shows (up to 8 s) |
| `{ "key": "Escape" }` | Escape, Tab, ArrowDown or ArrowUp. Never Enter: it sends a form |
| `{ "type": "words", "into": "selector" }` | Fills a field without sending it |
| `{ "pause": 700 }` | Waits, up to 3000 ms, for an animation |

**Targets:** a CSS selector; `{ "all": [selectors] }` for one spotlight around several elements; or
`{ "text": "Save", "role": "button", "in": "selector" }` for the element showing exactly those words (`role` is
`button`, `link`, `tab`, `heading`, `menuitem` or `any`).

## Each step sets itself up

Back, a jump and a reload play a step without the one before it. So every step brings the page to itself: its `go`,
then actions guarded so they only do what is missing. A sheet:

```json
"do": [
  { "click": "[data-testid=\"my-work-trust-open\"]", "unless": "[data-testid=\"trust-sheet\"]" },
  { "wait": "[data-testid=\"trust-hero\"]" },
  { "click": "[data-testid=\"trust-sheet\"] [data-testid=\"tab-fix\"]", "unless": "[data-testid=\"trust-sheet\"] [data-testid=\"tab-fix\"][aria-selected=\"true\"]" },
  { "scroll": "[data-testid=\"trust-proof\"]", "to": "top" }
]
```

A step that must not have the sheet open closes it: `{ "click": "[data-testid=\"trust-close\"]", "if": "[data-testid=\"trust-sheet\"]" }`.

## Selectors

- `data-testid` first, then a target by its words, then structure. Never a generated class.
- Scope inside a sheet or a menu: the same `data-testid` can be on the page behind it (a tab bar's `tab-review` is on
  My Work and in a sheet).
- Check every selector on the live page before relying on it: `node /workspace/browser.mjs eval "document.querySelectorAll('[data-testid=\"x\"]').length"`.
- A tour cannot work things out ("the workspace furthest along"): point at what is there, and write the card so it is
  true whatever is there ("says which stage this workspace is at", not "is at Code").

## Room for the card

The card is 400px wide (the story's 680, a wide one 520). It goes beside the spotlight, else under, else over, else in
the corner that covers the least of it; the check fails a card that covers what it points at. On a 1280x720 screen a
spotlight taller than about 330px leaves no room: scroll the part that matters to the top and spotlight that part.

## Workflow

1. **Find what to show** in the code that shipped, not in an issue or a description: `git log`, `git diff`, and the
   release notes of the version. Read the components for the `data-testid`s and the labels.
2. **Use it once** in your browser, on the page the tour will be on, and write down the selectors that work.
3. **Write the tour** to `/workspace/artifacts/tours/<id>.json`.
4. **Check it:**

   ```bash
   node /workspace/.claude/skills/my-guided-tour/tour-check.mjs /workspace/artifacts/tours/<id>.json        # add --live for a Live tour
   ```

   It plays the tour through the Workbench's player at 1440x900 and 1280x720: Next through every step (a picture of
   each), Back, a jump to every step, a reload and the end. It fails a step that cannot set up the page or find what
   it points at, a card over its spotlight or off the screen, a step that tried to save, a step that looks different
   when reached another way, and an end that does not put the page back. Read `report.md`, and **look at every
   picture** with the Read tool: the check knows where things are, not whether the card says the right thing about
   them. Fix and check again until it passes, with no warning you cannot explain.
5. **Save it:** the same command with `--save`. It saves only a tour that passes, to this Rancher's tours. The menu
   plays the Live build's tour (Current Live changes) and the installed version's (What's new); a tour of anything
   else is kept but not listed.
6. **Report:** the tour's title and id, its steps one line each, what you left out and why, and where it plays
   (Workbench menu: a Live tour under Current Live changes, in a Live tab).

## A tour of what Live changed

Asked for a tour of the Live build compared with the installed version, the prompt gives you two commits: the one the
installed release was built from, and the one Live serves (and whether Live has uncommitted changes: it serves the
working tree, so they are in it).

- What changed: `git diff <installed>..<live>` in the extension's checkout, plus `git diff` for uncommitted changes.
  Tour what a person can see and use; leave out what only changes the code.
- Walk both: the installed version in a tab without the Live channel, the Live build with `?dev-channel=live`. The
  story is the two: *Where we come from* is the installed version, *What we did* is Live.
- `"channel": "live"`, `"id": "live-<first 8 of the Live commit>"`, `"title": "What's new in Live"`,
  `"about": { "from": "<installed version> (<first 8 of its commit>)", "to": "Live <first 8 of the Live commit>" }`.
- Check it with `--live`, and save it with `--live --save`.
- When that build is released, its tour moves to stable with the code: "What's new in <version>", for everyone on the
  Rancher, in every tab (What's new in the Workbench menu), checked in a normal tab before it moves. So:
  - end *What we did* with the line `Live, <first 8 of the Live commit>` (it becomes `Since <version>`);
  - write cards that stay true once the build is released;
  - never spotlight or open what only a Live tab has (the Live dev section, Current Live changes, the Live badge): a
    normal tab has none of it, so the tour could not become What's new. Say it in words on a card instead.
