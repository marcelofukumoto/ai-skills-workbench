# Harvester Docs: Style Guide

The rules the SUSE docs reviewers enforce on harvester/docs, distilled from 723 review comments
(Nov 2025 to Nov 2026, 108 PRs): most of them (about 640) from the docs team's code owner, the rest from a
second docs reviewer (who reviewed every PR in the first section below) and two other docs writers. Each
rule cites a PR where a reviewer made that change. `before` → `after` examples are verbatim.

Used by the `my-harvester-docs` skill (writing) and the `my-harvester-docs-review` skill (reviewing). The reviewers are not perfectly consistent. Where they disagree, this guide picks one rule,
says why, and notes what else passes. When you edit an existing page, the page's own convention wins for
formatting choices (list numbering, menu-path bolding), so the page stays consistent.

## What reviewers changed on PRs written with these skills

Read these first. They are the mistakes we actually make.

- **PR 1179** (Restic and Kopia backups, 5 suggestions from the second docs reviewer, 4 comments from a backend engineer):
  - Plainer prepositions and adverbs: `the resources of these jobs and the number of jobs that run at the same time` → `the resources for these jobs and the number of jobs that can run simultaneously`; `Adjust the timeout to the size` → `Adjust the timeout based on the size`.
  - Active "completes": `until a running job is completed` → `until a running job completes`.
  - The verb goes before a long phrase: `while Restic or Kopia backups in the current repository exist` → `while Restic or Kopia backups exist in the current repository`.
  - The reviewer joined two short sentences with a semicolon (`no field for the backup type; Harvester uses the type of the backup automatically`). Apply it when suggested, but keep writing without semicolons.
  - The backend engineer: name the data engine instead of the UI's "Native": `Native backups` → `Longhorn V1 backups`, and give the UI label once. Check every other page for text that contradicts the new claim (the V2 lines in `csidriver.md` and `backup-restore.md`).
  - The backend engineer: list drivers as examples, not as the whole scope: `Harvester supports … LVM volumes, Longhorn V2 Data Engine volumes, or both.` → `… are designed to support third-party CSI drivers that meet these requirements. For example, …`.
- **PR 1180** (VPC egress gateway, 1 suggestion from the second docs reviewer, plus an open question about nested bullets):
  - A result stated as a "When…" clause: `When the virtual machine receives replies, outbound traffic passes through the egress gateway.` → `Receiving replies confirms that outbound traffic is passing through the egress gateway.` No reason was given.
- **PR 1178** (BGP speaker, 5 suggestions and 1 question from the second docs reviewer):
  - When a button becomes available, name both conditions: `The **Save** button remains disabled until every field contains a valid value.` → `The **Save** button remains disabled until all required fields are completed and all entered values are valid.` It is not a ruling on "enabled only after", which the same reviewer wrote in PR 1172. We reused the wording in PR 1180 for **Create**, unprompted.
  - A limit belongs where the value first comes up, and in the `kubectl` tab too. The AS range was only under the second AS field: `If so, consider stating it when AS numbers are first introduced in Step 4 (and in the kubectl tab).` The same goes for a rule on an optional setting: the review repeated the UI tab's `Every speaker requires a unique router ID, so specify a value only when a single host runs the speaker.` in the `kubectl` tab.
  - A rule the UI enforces, written as the instruction: `Each list accepts only addresses of its own family.` → `Add IPv4 and IPv6 addresses to their respective lists.`
  - The subject is who does it, and "using", not "with": `so that traffic from its virtual machines reaches the external network with their own IP addresses` → `so that virtual machines on the subnet reach the external network using their own IP addresses`.
  - The label and the state as the UI shows them, both bold: `The Harvester UI shows a subnet with any of these values as enabled` → `In the Harvester UI, **BGP** appears as **Enabled** for any subnet with one of these values`.
- **PR 1175** (redesigned VNC console, 4 suggestions from the second docs reviewer):
  - A list entry that opens with an example instead of saying what the item does: `- **Connection Status**: For example, **Connecting…**, **Connected**, or **Disconnected**.` → `- **Connection Status**: Displays the current status, such as **Connecting…**, **Connected**, or **Disconnected**.`
  - A sentence ending in a preposition: `so they are available in any browser that you log in from.` → `so they are available from any browser you log into.` The reviewer wrote "log into". The repo has "log in to" 8 times and "log into" twice (2026-11-18), so both pass.
  - Formal verbs: `Tries to connect again.` → `Attempts to connect again.`
  - A pronoun instead of the noun: `connects yours after you confirm` → `connects your session after you confirm`.
- **PR 1172** (resource health, 11 suggestions from the second docs reviewer):
  - Images had empty alt text: `![](/img/v1.10/resource-health/components-tab.png)` → `![Components Tab](…)`.
  - The reviewer renumbered steps explicitly: `1.` `1.` `1.` → `1.` `2.` `3.`.
  - A bold label without its element type: `**Save** is enabled only after you change something.` → `The **Save** button is enabled only after you make a change.`
  - Awkward possessives and "of" chains: `the name of the component` → `the component's name`; `The label of the **Show ignored** checkbox includes` → `The **Show ignored** checkbox label also indicates`; `the checks of a component` → `the checks for a specific component`.
  - Vague quantities: `some of its resources` → `specific resources within it`; `some resources of a check` → `specific resources within a check`.
  - Loose verbs: `a test volume that cannot have all of its replicas` → `cannot schedule all its replicas`; `and they are hidden` → `and remain hidden`; `with its severity` → `detailing its severity`.
  - Informal words: `expiry` → `expiration date`; `keep` → `maintain`; `change something` → `make a change`; `select a duration` → `select a new duration`.
  - A missing article in text copied from another page: `Manifest source files are located` → `The manifest source files are located`.
- **PR 1167** (storage performance): no article before a bold control name: `select a **Storage Performance Profile**` → `select **Storage Performance Profile**`.
- **PR 1162** (VNC console):
  - Alt text on both new images: `![VNC Console toolbar](…)`, `![Console in use warning dialog](…)`.
  - Every item in a label list is bold: `Connection status:` → `**Connection Status**:`.
  - Exact behavior instead of a shortcut: `Asks the guest operating system to restart … Unsaved work inside the VM is lost.` → `Sends a graceful restart signal to the guest operating system after you confirm. Unsaved work inside the VM may be lost if the OS shuts down without prompting the user.`
  - Clear referents: `The console that was taken over does not take the console back.` → `The disconnected session will not automatically retake control.`
  - When the UI version and the backend requirement differ, say both: `**Take Over** requires Harvester v1.7.0 or later.` → `requires the Harvester cluster to be running v1.7.0 or later. While the specific "Console in Use" dialog is a UI feature introduced in v1.10.0, the backend takeover capability relies on this minimum cluster version.`
- **PR 1161** (Hardware Devices menu): approved with no suggestions. It changed menu paths only, in the existing `**Advanced** > **USB Devices**` form.

## Voice and grammar

- **Address the reader as "you".** No "we", "our", "users" or "the user". `Users are advised to use an external Rancher` → `You must use an external Rancher instance` (PR 1135). `until the user consents` → `until you take specific actions` (PR 924).
- **Present tense for product behavior. No "will".** `The validating webhook will reject` → `The validating webhook rejects` (PR 1122). `It will trigger the migration.` → `This option triggers the migration of the virtual machine.` (PR 955). The second docs reviewer sometimes adds "will". Present tense still passes that review.
- **Active voice with a named actor**, usually "you" or "Harvester". `The MIGConfiguration object will only be created if` → `Harvester creates the MIGConfiguration object only if` (PR 938). `Configured maintenance mode strategies are preserved` → `Harvester preserves configured maintenance strategies.` (PR 1129).
- **Lead with the goal.** "To X, do Y", not "If you want X, then…". `If you would prefer to use Longhorn's automatic disk driver detection …, then don't add the disk` → `To use Longhorn's automatic disk driver detection feature …, do not add the disk` (PR 1150). Put the version or condition at the start of the sentence (PR 1130, PR 1127).
- **Short sentences.** No semicolons, no em dashes, no comma splices. Split them, or join with "This causes…" or "This occurs because…". `…before Longhorn completes its migration, causing existing RWX share-manager services…` → `…before Longhorn completes its migration. This causes existing RWX share-manager services…` (PR 1040). The code owner removed 13 em dashes in PR 1083 and PR 1077.
- **No contractions.** `If you don't want to use huge pages` → `If you do not plan to use hugepages` (PR 1115).
- **No hedges or filler**: "please", "be aware that", "note that", "simply", "if in doubt", "it is recommended to", "as usual", "currently", "occasionally". `please use the following command:` → `run the following command:` (PR 956). `It is recommended to select the target network through the UI instead.` → `select the target network on the UI instead.` (PR 1082).
- **Use "must" only when there are consequences. Don't write "should".** Give the instruction directly. `you should avoid setting a static hostname` → `avoid setting a static hostname` (PR 1140). `New installations should use UEFI.` → `To avoid issues and disruptions, use UEFI in new installations.` (PR 915).
- **"may", not "might"** (PR 1048, PR 966).
- **Articles everywhere.** `If disc contains last healthy replica of volume` → `If the disk contains the last healthy replica of a volume` (PR 921). `in cattle-monitoring-system` → `in the cattle-monitoring-system namespace` (PR 1057).
- **Name the thing, not a pronoun, when the referent isn't obvious.** `connects yours` → `connects your session` (PR 1175). `The console that was taken over does not take the console back.` → `The disconnected session will not automatically retake control.` (PR 1162).
- **Rephrase a sentence that ends in a preposition.** `available in any browser that you log in from` → `available from any browser you log into` (PR 1175).
- **Put "only" right before what it limits.** `The add-on can only be enabled when there is more than one node` → `You can enable the add-on only when the cluster has more than one node.` (PR 920).
- **Avoid "There is" and "There are" openings.** `There is currently no viable workaround` → `No viable workaround is currently available.` (PR 937).
- **Use the serial comma, a comma after an introductory phrase, and a comma before ", and then"** in steps. `Save changes and then select` → `Save your changes, and then select` (PR 1106).
- **Hyphenate compound modifiers; leave noun compounds open.** `single node … multi node deployments` → `single-node … multi-node deployments` (PR 922). No hyphen after an "-ly" adverb: `newly-allocated` → `newly allocated` (PR 1083). Write `reprovision` and `hotplug`, not `re-provision` and `hot-plug`.
- **Numbers**: spell out small counts in prose (`three replicas in a three-node cluster`, PR 936; `fewer than two`, PR 1079). Use numerals with units (`2 CPU cores`, `512 KiB`). Write ranges as `8 to 16 MiB` (PR 1083).
- **Emphasis is italics, sparingly, never bold, never caps.** `only **one replica**` → `only *one replica*` (PR 936). `**does NOT ask for double confirmation**` → `**without asking for confirmation**` (PR 1108).
- **Explain the cause, not only the symptom**, and describe outcomes exactly: `restoring a VM snapshot gets stuck` → `will fail due to a deadlock` (PR 1169). `If the command returns nothing` → `If the command returns null or an empty string` (PR 1118).
- **Replace vague subjects with the thing itself.** `The add-on covers…` → `**harvester-seeder** handles…` (PR 1126). `This release supports…` → `Harvester v1.9.0 supports…` (PR 1116). `This deletes the Upgrade CR` → `This action deletes the Upgrade CR` (PR 1113).
- **American spelling**, and proofread: `utilised` → `utilized` (PR 940), `enrol` → `enroll`, `complimentary` → `complementary` (PR 1112).
- **Write for translation** (a docs writer): `If you leave them unset` → `If you do not set an option` ("unset doesn't really translate", PR 1147).

## Word choice

- **"virtual machine" in prose, never "VM"**, and don't define "(VM)". Keep "VM" only where it is part of a UI label as displayed (the **VMs** tab), a fixed name ("VM network"), or the title of a linked page. `allows virtual machines (VMs) to connect` → `allows virtual machines to connect` (PR 1069). The code owner made this change about 70 times. The second docs reviewer still writes "VM" sometimes, but "virtual machine" passes both.
- **Expand abbreviations**: OS → operating system, LB → load balancer, HCP → Harvester Cloud Provider, IPs → IP addresses (in descriptions), GUI → Harvester UI, LH → Longhorn (PR 1179: a reviewer's `LH V1 VM Backup` went in as `Longhorn V1 VM Backup`).
- **Spell out an acronym on first use**: `ReadWriteMany (RWX)`, `High Availability (HA)`, `Multi-Instance GPU (MIG)` (PR 1116, PR 1166, PR 938).
- **"add-on", not "addon".** `nvidia-driver-toolkit addon` → `**nvidia-driver-toolkit** add-on` (PR 919).
- **"screen" for a UI view, "tab" for a tab, "page" only for web or doc pages.** `On the Virtual Machines page` → `On the **Virtual Machines** screen` (PR 1061). The GitHub page is still a page: `[Harvester **Releases** page]`.
- **"on the Harvester UI"**, with "the". `in the Rancher UI` → `on the Rancher UI` (PR 1140).
- **"using" for the method.** Avoid "via" and "with": `change the network with kubectl` → `update the network using kubectl` (PR 1168).
- **"for example,", never "e.g." or "i.e."** Use "(for example, `x`)" for one sample and "such as A, B, and C" for a list. Don't write "and more" or "etc." (PR 1078, PR 1077, PR 1108, PR 1175).
- **No slashes for "and" or "or".** `RKE2/K3s` → `RKE2 or K3s` (PR 1140). `CPU/Memory usage` → `CPU or memory usage` (PR 1057).
- **Preferred words**: "ensure", not "make sure" or "be sure to". "before", not "prior to". "because", not "since" or "due to". "issue", not "bug" or "problem". "use", not "utilize". "start", not "commence". "remain", not "stay". "latest", not "newest". "confirm", not "acknowledge". "attempt", not "try" (PR 1175). "expiration date", not "expiry". "Additionally" or "Furthermore", not a sentence-initial "Also". "outperforms", not "performs better than". "Sample output", not "Example output".
- **Avoid**: "blacklist", "dummy", "modern", "never" (write "Do not"), "simply", "the above" or "below" as a locator (write "the preceding" or "the following", or name it).
- **Harvester terms**:
  - "management node", not "control-plane node" (PR 1122).
  - "guest cluster", not "downstream cluster" (PR 1085).
  - Nodes are "deleted", matching the **Delete** action (PR 1108).
  - "Harvester", not "SUSE Virtualization", in these docs (PR 1069).
  - "Rancher", not "Rancher Manager" (PR 1082).
  - A feature is "enabled", a component is "deployed" (PR 918).
  - "hugepages", "bare-metal", "dropdown list".
- **Product and component names, exactly**: KubeVirt, Kube-OVN, Longhorn, Longhorn V2 Data Engine, Longhorn Manager, Longhorn Instance Manager, the Harvester Cloud Provider, Harvester CSI Driver, Harvester Node Driver, Harvester Terraform Provider, the CPU Manager, the Descheduler, Secure Boot, Maintenance Mode, NGINX, the Traefik Ingress Controller, SUSE Linux Micro, YAML, SSH, DNS, ARM64. Use the code form only for the literal chart, deployment or pod (`harvester-cloud-provider` pod).
- **Generic concepts stay lowercase and plain**: "volume snapshots", "load balancer" (but `LoadBalancer` for the service type), "provider network", "network policies", "machine pools".
- **Kubernetes kinds** in PascalCase followed by their noun: "ConfigMap object", "the `harvester` ManagedChart resource", "the `BlockDevice` custom resource". Name a specific object as "the `<name>` <Kind> in the `<ns>` namespace", never `name/namespace` (PR 958, PR 1130). Reviewers mix code and plain for kind names. Pick one per page.
- **One term for one thing per page.** "Use 'default Kubernetes pod network' here as well." (PR 1053).

## UI elements and navigation

- **Bold every UI label exactly as the UI shows it** (screens, tabs, buttons, fields, options, menu items, dialog titles, displayed states and messages). Never use backticks or quotes for UI text. `click Create to create a new VM` → `Click **Create**.` (PR 1061). `select "Perform MOK Management"` → `select **Perform MOK Management**` (PR 1112). UI states and messages are bold too: `the **Migrating** state`, `the message **This console is in use** is displayed`. Values from a custom resource or kubectl output use code: `the Images preloaded state` (PR 1120).
- **Take labels from the strings file** (`pkg/harvester/l10n/en-us.yaml` in harvester-ui-extension) or the running UI. Match the case and the words.
- **No article before a bold control name used as an object**: `select **Storage Performance Profile**` (PR 1167). Do **name the element type** when the label is the subject or needs context: `The **Save** button`, `the **Show ignored** checkbox`, `the **Cloud Config Secret Name** field on the **Addon: Harvester Cloud Provider** tab` (PR 1172, PR 1078).
- **Don't bold concepts or lead-in phrases.** Bold is for UI text and for the term in a definition list.
- **Verbs**:
  - **go to**: navigation and tabs. `On the Harvester UI, go to **Advanced** > **Add-ons**.`
  - **select**: menu items, options, checkboxes, radio buttons, rows, dropdown values. `select **⋮** > **Enable**`
  - **clear**: uncheck. `Clear **Clone volume data**.` Never "tick" or "untick".
  - **click**: buttons and links. `Click **Create**.` The second docs reviewer also accepts "Select **Create**". Use one verb per page.
  - **specify**: text input. `Specify a unique name for the cloned virtual machine.`
  - **Verify that** for checks, **Ensure that** for requirements. Not "Confirm", "Check if" or "Be sure to".
- **Navigation paths** use ` > ` with each item bold: `**Advanced** > **Add-ons**`. The action menu is `**⋮**` (U+22EE, never `:` or `...`): `select **⋮** > **Edit Config**`. The repo also has the one-span form `**⋮ > Edit Config**`, and both pass. On a new page, use separate spans (the add-on pages and the second docs reviewer's suggestions do). When editing, match the page.
- **Start a UI procedure with "On the Harvester UI, go to …"** (PR 940, PR 1106).
- **Location first, then action**: `Under spec.values.kubevirt.spec, remove the workloadUpdateStrategy field.` (PR 1058). Order steps the way the fields appear in the UI (PR 1061).
- **Key combinations** are plain text: Ctrl+Alt+Del, Ctrl+W, F11.

## Procedures and lists

- **Introduce a procedure with a sentence**: `To <goal>, perform the following steps:`. State when it applies before the steps (PR 1078, PR 1120).
- **Every action is a numbered step. One action per step, an imperative verb, a period at the end.** A bare command block between paragraphs becomes a step with a lead-in (PR 1135, PR 1150). `1. Create EIP` → `1. Create an external IP.` (PR 1085). Split compound steps (PR 1112). No bold "Label:" lead-ins on steps (PR 1057).
- **Numbering**: on a **new page**, number steps explicitly (`1.`, `2.`, `3.`). The second docs reviewer renumbered PR 1172's repeated `1.` that way, and nobody has asked for the reverse. When **editing a page**, follow its existing style. Most of the repo, and the code owner's own suggestions, repeat `1.`. Both render the same.
- **Blank line between steps.** Content under a step (details, code, images, admonitions, sub-bullets) is indented **4 spaces**.
- **Results go after the step**, as an indented paragraph or as a present-tense paragraph after the list, not inside the action sentence. `1. Reboot the node. The DHCP server should now return…` → `1. Reboot the node.` followed by `The DHCP server returns…` (PR 922).
- **Make a link the step itself** when the step is done on another page: `1. Follow [Generate the cloud-config…](…).` → `1. [Generate the cloud-config for the Harvester Cloud Provider](…).` (PR 1063).
- **End a form procedure with the commit step** (`1. Click **Create**.`, PR 1069). Walk through forms tab by tab: `On the **Basic** tab, configure the following settings:` followed by a field list (PR 1085).
- **Branches** become sub-bullets under one step (`run either of the following commands:` with `- Configured to use a VLAN:` and so on, PR 897). Sub-steps use `a.`, `b.`, `c.` (PR 1130).
- **"(Optional)" goes at the start of an optional step**: `1. (Optional) Select **Virtio Block Multi-Queue**.` For a field, it follows the name: `- **Reason** (optional): …`.
- **No vague steps** ("Wait a while", "Repeat as necessary", "it will be successful"). Say what to watch for: `Monitor … until the process completes` (PR 1108).
- **Answer the reader's questions**: whether the defaults are safe to keep, why and when to pick an option, whether a value is required or only an example, and whether procedures must run in order (PR 1069).
- **Bullets use `-`, never `*`.** Number a list only when it is a sequence.
- **Introduce every list and table with a full sentence ending in a colon**, usually "the following": `Harvester manages the lifecycle of the following embedded add-ons:` (PR 1135).
- **Definition lists**: `- **Term**: Description.`, with the colon outside the bold, the term as a noun phrase in sentence case (or the exact UI label), and a capital letter after the colon. `- **Pool metadata size.** LVM auto-sizes…` → `- **Pool metadata size**: When the thin pool is created…` (PR 1083). Field and setting entries say what the value is, its unit and its default: `- sshTimeoutSeconds: (Optional) Number of seconds Harvester allows for the SSH connection to be established. The default value is 30.` (PR 964). One entry per field. An entry for a UI element starts with what the element does or shows (`Displays…`, `Sends…`, `Opens…`), never with an example (PR 1175).
- **Turn inline enumerations and run-on option lists into a lead-in plus bullets** (PR 929, PR 1077).
- **Tables** are for comparing options. Give each one a header row in Title Case, the `| --- |` alignment row, short cells (details go in a list after the table), no em dashes in cells, and a lead-in sentence. Keep them to about 3 columns. PR 1172's 4-column table overflowed the docs column and became a list. When a column covers only one case, name that case in the header, not in a note under the table: `VM Backup` plus "The **VM Backup** column indicates support for Longhorn V1 backups" → `Longhorn V1 VM Backup` (the backend engineer, PR 1179).
- **Alternative methods** (UI and CLI, API and script) use Docusaurus `<Tabs>` and `<TabItem>`, not "Via X" headings. Model them on `docs/vm/create-vm.md` (PR 1063). Close every tag.

## Admonitions

- Docusaurus syntax, with a **blank line after the opening and before the closing `:::`**:

    ```
    :::note

    Text.

    :::
    ```

- Pick the type by severity:
  - `:::note`: side information, version-specific clarifications, "not affected" scopes.
  - `:::tip`: recommendations and workarounds ("Select **dm-thin** if you expect…", PR 1083).
  - `:::info important`: hard requirements, unsupported operations, must-do steps, replacements. Use this form (92 in the repo), not `:::important`.
  - `:::caution`: risk of failure, breakage or misconfiguration, deprecations with upgrade consequences.
  - `:::warning`: security issues and data loss. Never `:::danger`.
- **Don't stack admonitions.** Merge them into one with a list. "We avoid stacking admonitions because doing so interrupts the flow of reading." (PR 1090).
- **Introduce the feature before its caveats**, and move notes to the section intro where they apply to everything (PR 917, PR 1040).
- Replace inline "Note:" asides with a plain sentence or a real admonition (PR 1063).
- Inside a step, indent the admonition with the step's content (4 spaces).

## Images

- **Every image has alt text**, a short Title Case name of what it shows: `![Create Ignore Rule](/img/v1.10/resource-health/create-ignore-rule.png)` (PR 1172), `![Harvester Cloud Provider Configuration in Rancher Cluster Object]` (PR 1078). Don't use a filename or an abbreviation. Many older pages have `![]()`. The second docs reviewer flags it on new content.
- **New images** go in `static/img/v<dev-version>/<area>/` and are referenced from `/img/…`, with kebab-case names that say what they show. Don't reuse or overwrite another version's image.
- **Put the image inside the step it illustrates**, indented, after the step's text (PR 1061, PR 1099, PR 1108). A diagram belongs in the intro and gets no heading of its own (PR 1069).
- **Introduce an image with a sentence** that says what it shows, not a caption fragment: `The following image shows the default UI options for Harvester Cloud Provider v0.2.12:` (PR 1078).
- Screenshots come from a real build, in light theme, cropped to the relevant part, with no test fixtures or personal data. See the `my-harvester-docs` skill.

## Links

- **Relative `.md` links with anchors** for internal pages, never absolute docs.harvesterhci.io URLs: `[Create an Overlay Network](./harvester-network.md#create-an-overlay-network)` (PR 1069). Include `.md` (PR 946).
- **Cross-references read "For more information, see [Page or Heading Title](path.md#anchor)."** The phrase comes first. Variants that pass: "For details", "For instructions", "For information about X". Don't write "Refer to", "Check out", "See [X] for more information" or "as described in".
- **Link text is the target's title**, never "this guideline", "here", "this documentation", "below" or a bare URL. `using [this guideline](…)` → `[Configure a common CPU model](…)` (PR 959). For external links, name the source after the link: `see [Create VLAN](…) in the Kube-OVN documentation.` (PR 1069). For a KB article, name it as `the SUSE Support Knowledge Base article [Title](…)`.
- **Prefer folding the link into the sentence** over a trailing "See…": `[Log in to a Harvester node](…) using the root account.` (PR 897). Define a concept with an inline link: `Cluster-wide configuration for virtual machine [live migration](../vm/live-migration.md).` (PR 1118).
- **Link settings with code-formatted text**: ``[`default-vm-delete-protection`](../advanced/settings.md#default-vm-delete-protection)`` (PR 1165).
- **Issues**: `issue [#11098](https://github.com/harvester/harvester/issues/11098)`. Known-issue sections end with `Related issue: [#9880](…)`, singular for one issue. Don't write `harvester/harvester#11098` or a bare URL.
- **Don't link to HEPs** (PR 897). Put the essential information in the page rather than sending the reader to external docs (PR 1069).
- **When you rename a heading**, update every anchor and link text that points to it (PR 1101, PR 1140).
- `onBrokenLinks` is `warn`, so broken links don't fail the build. Check them.

## Headings and page structure

- **Title Case**, with short articles, conjunctions and prepositions in lowercase. Code formatting is allowed: `### 6. Live Migration Configuration Applied Directly to the kubevirt Object` (PR 1118). Spell out abbreviations: `### Choosing a VM Disk Bus` → `### Choosing a Virtual Machine Disk Bus` (PR 1075).
- **Task sections use gerunds**: Installing and Enabling the Add-on, Ignoring a Check, Viewing…. No "How to…": `### How to Resume a Node…` → `### Resuming a Paused Node Upgrade` (PR 924). No questions as headings (PR 1069). Imperative headings also appear in the repo. Match the page.
- **Short headings**, not sentences (PR 966, PR 1112). No step numbers in headings, except numbered known issues on upgrade pages (`### 4. Restart Required for Running Virtual Machines`).
- **Don't repeat the page title as an H2.** The subject goes in `title` (PR 1085). Don't repeat the subject in sub-headings: `## Enabling descheduler Add-on` → `## Enabling the Add-on` (PR 920).
- **A shallow heading tree**: no empty parent sections, no skipped levels, and no heading that adds a level without content. Use bold lines as sub-headings at the deepest level (PR 1078, PR 1090). Use real headings, not bold pseudo-headings, for sections.
- **Open a page or section with what the feature does**, never "This page describes…" (PR 897). Put key information first, close to where it's needed, and delete duplicates (PR 1118, PR 1105).
- **Code before the text that assumes the reader has seen it** (PR 1062). Give context first, then labeled examples next to each other (PR 1096).
- **Suffixes** "(Recommended)" and "(Legacy)" can go in headings (PR 1078).

## Code and commands

- **Commands**: "run the following command:" or "To X, run the command `Y`.", never "use" or "issue". Name the tool: "the `nmcli` tool", "the `cat` command" (PR 956, PR 897).
- **Every fence has a language**: `bash` for commands (most common in the repo; `shell` also passes), `yaml`, `json`, and `text` for output and formulas.
- **Introduce a code block with a sentence**, and say afterwards how to read the output: `When the output is empty, the issue exists in your environment.` (PR 958). Label sample output with `Example:` on its own line, not "for example:" or "like below" (PR 924, PR 966).
- **Placeholders**: `<version>`, `<node-name>`, or `UPPER_SNAKE`, followed by "Replace `<x>` with …" (PR 922, PR 1120). Pick one style per page.
- **Code-format literal values**: field and setting names, annotations, labels, file paths, namespaces, pods, values (`0`, `true`, `30`), option values, HTTP methods and exact error strings. Follow each with its noun: `the migratable parameter`, `the data-engine-number-of-cpu-cores setting` (PR 1052, PR 1121). Use the exact field name, not a paraphrase (PR 956).
- **Don't code-format** concepts, product names or UI labels: `the Harvester Cluster kubeconfig file` → `the Harvester cluster's kubeconfig file` (PR 1063).
- Explain flags with inline YAML comments, and cryptic arguments in prose: `using -l 90%FREE (allocating 90% of the volume group's remaining free space)` (PR 1075).
- After applying a reviewer's suggestion, check YAML indentation. Re-indented suggestions have broken nesting before (PR 1135, PR 1078).

## Versions and feature labels

- **`_Available as of vX.Y.Z_`** goes on its own line directly under the heading, before any intro or note (PR 938, PR 1162).
- **In prose**: "Starting with vX.Y.Z, …", not "As of", "Starting from" or "Until". Write ranges as "vX.Y.Z and later versions" or "vX.Y.Z and earlier versions", and "Prior to vX.Y.Z" for earlier behavior (PR 1066, PR 927, PR 934).
- **Always use the "v" prefix, and name the product when the version could be ambiguous**: `Harvester Cloud Provider v0.2.12`, `add-on v0.4.0` (PR 1110, PR 1075). Never "this release" (PR 1116).
- **State the fixed version in its own sentence**: `This issue is resolved in Harvester v1.9.1.` (PR 1130). On upgrade pages, name only the target version when the source doesn't matter: `After upgrading to v1.8.x` (PR 1105).
- **If the UI ships in one version but needs a backend version, state both** (PR 1162).
- **Feature labels** (Experimental, Technical Preview, GA, Deprecated): use the wording vetted in `docs/getting-started/document-conventions.md#feature-labels` as is ("PM already vetted", PR 1115). An experimental or preview page puts the label in the front-matter title: `title: "Descheduler (Experimental)"` (PR 920). The add-on list in `docs/advanced/addons.md` carries the label too.
- **Maturity changes**: `The **virtual-machine-auto-balance** add-on is classified as *experimental* in Harvester v1.9.0 and reaches general availability (GA) in v1.9.1.` (PR 1126).
- **Deprecation**: `Support for <X> is deprecated in vX.Y.Z and will be removed in a later release. Existing <…> will continue to function, but <consequence>. To avoid issues and disruptions, use <Y>.` (PR 915). For a deprecated add-on, replace the old text with one line and a pointer: `**rancher-vcluster** is deprecated in Harvester v1.9.0. Use the [**rancher-k3k** add-on](./rancher-k3k.md) instead.` (PR 1106). On the settings page, the version goes in a `**Versions**:` line, not the heading (PR 1109).

## Front matter, placement and versions

- Copy the front matter and the `<head>` canonical block from a sibling page: `sidebar_position`, `sidebar_label`, `title`, plus `keywords` and `description` if the siblings have them. `title` follows the siblings' convention: `title: "Rancher K3k Addon"` → `title: "Rancher K3k"` ("the related doc pages don't include it", PR 1106). `sidebar_label` is the same as the title or shorter.
- Canonical: the `docs/` copy points at the Latest version's URL (`https://docs.harvesterhci.io/v1.9/…`). The code owner updates these at each release (PR 1133). For a page that exists only in Dev, point at the Dev URL (`/v1.10/…`, PR 1172 passed review).
- `docs/` is Dev and `versioned_docs/version-vX.Y/` are the released versions. **A fix goes into every copy that has the same text and ships the behavior.** Reviewers post identical suggestions on each copy (PR 1048, PR 1156, PR 1169), so apply them to every copy.
- New add-on: a page in `docs/advanced/addons/`, plus a line in the list in `docs/advanced/addons.md` with its label: `* [harvester-resource-health-controller](./addons/resource-health.md) (Experimental)`.
- Don't touch `i18n/zh`.

## Templates

**Experimental or standalone add-on intro** (PR 1156 and PR 1172, applied to five add-on pages):

```
_Available as of v1.10.0_

:::note

**<addon-name>** is an *experimental* add-on. For information about feature maturity, see [Feature Labels](../../getting-started/document-conventions.md#feature-labels).

This add-on is not included in the Harvester ISO, but you can download the manifest (`<addon-name>-addon.yaml`) from the [Harvester **Releases** page](https://github.com/harvester/harvester/releases). The manifest source files are located in the `addons/standalone` directory of the [Harvester repository](https://github.com/harvester/harvester/tree/master/addons/standalone).

:::
```

**Installing an add-on** (`rancher-vcluster.md`, PR 1106):

````
If you are using the Harvester kubeconfig file, you can install the add-on by running the following command:

```bash
kubectl apply -f https://github.com/harvester/harvester/releases/download/<version>/<addon-name>-addon.yaml
```

Replace `<version>` with the version of your Harvester cluster (for example, `v1.10.0`).
````

**Settings entry** (`docs/advanced/settings.md`, PR 1114, PR 1115, PR 1118, PR 1109):

```
### `setting-name`

**Versions**: v1.10.0 and later

**Definition**: Noun phrase with no leading article ("Number of seconds Harvester waits before…", "Setting that enables…"). Link to the feature page.

<What it does, when to change it.>

**Default value**: `120`

**Example**:

<Instruction sentence, then the value in a fenced block.>
```

**Known issue on an upgrade page** (`docs/upgrade/v1-8-x-to-v1-9-x.md`, PR 958, PR 1122, PR 1127):

```
### N. Short Title Case Description

In <versions>, <what happens and when>.

#### Symptoms
#### Mitigation        ← preventive steps before the upgrade, when there are any
#### Workaround        ← "The workaround involves <overview>." then numbered steps

Related issue: [#NNNN](https://github.com/harvester/harvester/issues/NNNN)
```

**Troubleshooting entry** (PR 1101, PR 1130): `## <Title>`, then `### Issue Description`, `### Root Cause`, `### Workaround` (numbered steps), and `**Expected result**:`.

## Before you push

- [ ] Every image has Title Case alt text, sits under `/img/v<dev>/<area>/`, and is placed inside its step.
- [ ] No "VM", "e.g.", "please", "we", "will", contractions, semicolons or em dashes in prose.
- [ ] Every UI label is bold, matches `en-us.yaml`, and uses the right verb (go to, select, clear, click, specify).
- [ ] Steps are numbered consistently, with one action each and 4-space indentation for content under them.
- [ ] Admonitions have blank lines inside, and none are stacked.
- [ ] Links are relative `.md`, in the "For more information, see [Title](…)." form, with anchors that resolve.
- [ ] Version lines and feature labels are right, and every affected `versioned_docs` copy is updated.
- [ ] Every fence has a language, and every code element has its noun.
