# Longhorn docs: what the reviewers ask for

The rules longhorn/website's reviewers (`@longhorn/doc` and the Longhorn maintainers) apply, each with the pull request
whose review asked for it. The version's own `content/docs/<version>/document-conventions.md` comes first: its release
labels, feature labels and admonitions. This file is what a review adds to it. Read both before writing.

## Facts

- **Every sentence is checked against the code.** A maintainer reads the change next to longhorn-manager and rejects
  what it does not do: a statement that `retain >= 1` is required when cleanup-only tasks use `retain: 0` and age-based
  jobs ignore it (PR 1453); "every V2 pod takes ownership of hugepages" when a setting turns hugepages off (PR 1451).
  Take names, defaults, units and conditions from the code, and say a condition where there is one.
- **Scope each statement to where it holds.** "This statement is too broad and conflicts with the V2 flow below" (PR
  1451); "Qualify the restriction to pods not permitted by another ingress rule so the upgrade notes do not overstate
  the impact" (PR 1474). Name the data engine, the access mode, the version range or the policy it applies to.
- **Versions are facts too.** Which releases support a behavior is checked release by release: "v1.11.x, v1.12.0,
  v1.12.1 and v1.12.2 don't support live upgrade" (PR 1451); "Upgrading from v1.12.2 to v1.13.1 or later: Live upgrade
  is supported" (PR 1475).
- **Defaults with their meaning.** "The default value `2880` corresponds to 48 hours" (PR 1455). A setting's entry
  starts with `> Default: \`value\`` (references/settings.md, PR 1488).

## One version, one story

- **A new statement must not contradict another page of the same version.** "The 1.13.0 upgrade guide still instructs
  users to detach all V2 volumes ... the same versioned documentation will give conflicting upgrade instructions;
  update the related guide" (PR 1451); "This page also needs to be aligned" (PR 1475); "Will these be aligned in
  another PR?" (PR 1454). Grep the version folder for the behavior you describe and align every page, or say in the PR
  body which follow-up does.
- **The same fix in every version that has the behavior** (PRs 1463, 1472, 1485, each across 1.11.0 to 1.14.0). A
  new feature only in its milestone's folder (PRs 1486, 1488).
- **Remove what no longer applies rather than warn around it.** "Removing it is simpler and less confusing for the
  users" (PR 1475, a procedure that did not work in that version).
- **Change every place an example is used.** Replacing MinIO with RustFS in an example left exports and a description
  still about MinIO's certificates (PR 1464): follow the example through the whole page.

## Structure

- **Prerequisites first.** "Should mention the `Prerequisites` first, so the layout will be `## Live Upgrade`,
  `### Prerequisites`, ..." (PR 1447).
- **Give context before an instruction.** "Please add explanation or context before starting 'Detach all v2 ....'"
  (PR 1451).
- **One heading per data engine** where the behavior differs: `#### V1 Data Engine`, `#### V2 Data Engine` (PR 1451).
- **A page with a table of contents at the top lists every heading**: add yours (references/settings.md,
  important-notes/_index.md, nodes-and-volumes/volumes/rwx-volumes.md).
- **Important notes** follow `.github/agents/important-notes.agent.md`: one flowing paragraph that says the problem, the
  change and what it gives the user, without "Why:", "How:" or "Benefits:" labels and without variable names, opening
  "Longhorn v{{< current-version >}} introduces ..." and ending "For further details, refer to [Setting
  Name](../references/settings#anchor) and [Longhorn #<n>](https://github.com/longhorn/longhorn/issues/<n>)."

## Admonitions and cross-references

- **Write admonitions the way the page does**: `> **Note**:` with the text after it, or on the next `>` line as
  document-conventions.md does. Several warnings go in one admonition as a list, not as separate blocks (PR 1447:
  single-node clusters and backups in one **Warning**).
- **Highlight what breaks**: a limit the user must know before acting is a **Warning**, not a sentence in a
  paragraph ("We need to mention and highlight the v2 live upgrade is not supported in 1-node cluster", PR 1447).
- **A parameter or setting ends with where to read more**, on its own line in the blockquote: `> For more details, see
  [Storage Tags](../../nodes-and-volumes/nodes/storage-tags).` The link text is the target page's title (PR 1455, every
  parameter). A global setting that a parameter overrides is named and linked the same way: `> Global setting:
  [Disable Revision Counter](../settings#disable-revision-counter).` (PR 1455).
- **Links resolve from the page's URL, without `.md`.** Hugo serves `a/b.md` at `a/b/`, so one more `../` than the file
  path suggests; `_index.md` is served at its folder. A link to a page that is not in the version's tree is a broken
  link, and CI does not catch it: "no `content/docs/1.13.0/deploy/upgrade/v2-instance-upgrade` page exists in this
  tree. As written, the live-upgrade and `#prerequisites` links will render as broken links" (PR 1451). Check with
  `links.mjs`.

## Words

- **UI labels in bold, exactly as the UI writes them**; a setting is its UI name in bold with its name in code the first
  time: "go to **Settings** and configure ... **Instance Manager Upgrade Timeout** (`instance-manager-upgrade-timeout`)"
  (PR 1447).
- **Steps are numbered** and each does one thing: "1. Upgrade the Longhorn manager ... 2. In the Longhorn UI, go to
  **Settings** ..." (PR 1447).
- **Terms as the docs write them**: Longhorn Manager, Instance Manager, V1 Data Engine and V2 Data Engine, ReadWriteMany
  (RWX), StorageClass, PersistentVolumeClaim (PVC) (PRs 1451, 1455, 1461).
- **Name the component that does it**: "Each Longhorn Manager exposes the metrics of the requests sent by its
  Kubernetes client" rather than an unnamed subject (PR 1461).
- **Spelling is checked by CI** (codespell, file names too); doubled words and typos were a PR of their own (PR 1485).

## Images

- **`static/` is shared by every version folder.** An image that an older version's page uses stays as it is; a new
  screenshot is a new file.
- **Alt text**: the `figure` shortcode ignores `alt`, so a Markdown image `![What it shows](/img/...)` carries it, or a
  `caption` says what the image shows.
