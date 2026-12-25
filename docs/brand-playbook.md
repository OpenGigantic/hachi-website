# Hachi product website brand and content playbook

This playbook defines the positioning, audience messaging, page copy, and motion-graphics budget for the Hachi product website.
Every section follows the Hachi writing standard in `docs/style-guide.md` and the visual rules in `design-system/readme.md`.

## Brand positioning

Hachi is an open-source autonomous agent engine that runs on your own machine.
You hold the leash: Hachi acts within the permissions and spending limits you configure, and every skill is a plain-text ObjectGraph (`.og`) file you can read and review.
Endorse the product as "Hachi by Open Gigantic", and keep the wordmark lowercase as `hachi`.

Most AI agent sites promise hands-off automation without explaining cost limits, permissions, or where files go.
Hachi takes the opposite position: trust comes from visible boundaries enforced in code.

## Target audiences

The website speaks to three groups without hiding plain explanations behind jargon or diluting technical proof.

### Everyday users

Everyday users want help with recurring work across email, calendar, documents, browser tasks, and chat apps without risking surprise bills or unintended actions.
They care about three answers in plain language:
- What Hachi can handle for you today: Gmail, Google Drive, Calendar, Notion, Slack, browser tasks, and updates over Telegram, Discord, or WhatsApp.
- How Hachi asks before acting: a calm approval card explains what Hachi wants to do and why before any sensitive step runs.
- How you cap spending: set a daily or session dollar limit once, and Hachi stops before crossing it.

### Management and operations leaders

Managers, founders, and operations leads evaluate cost predictability, audit trails, and data privacy before allowing an agent near team workflows.
They care about four guarantees:
- Predictable spend: per-turn caps, per-session caps, and a daily spend ledger prevent runaway model invoices.
- Reviewable behavior: skills and memory live in plain-text `.og` files with version numbers and changelog entries, so changes are inspectable in git or any text editor.
- Local-first privacy: Hachi runs on your own hardware, binds its gateway to localhost with bearer-token auth, and keeps credentials in the OS keyring.
- Guardrails against bad inputs: untrusted third-party text is labeled as data before the model reads it, and new memory writes wait in quarantine until a person approves them.

### Engineers and researchers

Engineers and researchers inspect the architecture, protocol, and measurements before installing.
They care about verifiable facts:
- On the 72 bundled skill nodes (about 16,000 tokens in all), routing a query through the 30-token `::index` loads 248 tokens, 98.5% fewer than sending every skill in the prompt.
- Below about 30,000 tokens of skills, a cached prompt costs about the same, so index routing pays off as a library grows.
- `save_skill` bumps versions, appends a `::changelog` entry, and runs `::assertion` checks before a learned procedure executes.
- `import-linter` enforces module layers in CI: edges import the service layer, which imports the synchronous core engine, never in reverse.
- Hachi ships under Apache-2.0 with a patent grant, and the `.og` specification v1.0 and arXiv paper `2604.27820` are published under CC BY 4.0.

## Voice and vocabulary

Write like a calm colleague explaining how a system works at a whiteboard.
Address the reader as "you", and refer to Hachi in the third person ("Hachi is on watch", "Hachi wants to run a command", "Hachi is resting").
Use sentence case for every heading, label, and button.
Avoid emoji, em dashes, and selling adjectives.

Use the in-product vocabulary consistently across marketing and UI:
- Permissions: the leash, and "you hold the leash".
- Background monitoring: on watch.
- Completed work: Hachi is resting.
- Sub-agents: the pack.
- Skill catalog: the kennel.
- Status states, lowercase: `working`, `on watch`, `done`, `blocked`.

## Site map and page copy deck

Every route has one primary job and one clear next step.

### Home (`/`)

The home page introduces Hachi in plain English, lets visitors switch between an everyday, management, or engineering lens, and walks through the architecture via an interactive scroll-to-reveal sequence.

- Hero headline: An autonomous agent on your machine, with you holding the leash.
- Hero subhead: Hachi runs long tasks across your files, calendar, and tools while enforcing spending limits and permissions in code.
- Primary CTA: Install hachi (copyable one-line installer for macOS, Linux, Windows PowerShell, and `uv tool install hachi-og`).
- Secondary CTAs: See how it works for teams, Read the `.og` spec, View paper `2604.27820`.
- Audience lens switcher: For everyone, For managers, For engineers.
- Proof strip: 98.5% fewer prompt tokens via `.og` routing, 3 code-enforced permission tiers, localhost bearer-token gateway, Apache-2.0 open source.
- Pinned scroll-to-reveal chapters: Ignition, Four isolated planes, 30-token `.og` index lock-on, Code-enforced leash and budget wall, Loyal Loop convergence.
- Interactive proof section: live `PermissionGate` simulator (`sandbox`, `guided`, `unrestricted`) paired with a clickable `.og` node router.

### Everyday and management overview (`/for-teams`)

This page translates Hachi's technical controls into outcomes for non-technical users, managers, and operations leads.

- Headline: Give your work an assistant without giving up control.
- Subhead: Set a spending cap, review every sensitive action in plain English, and keep files and credentials on your own computer.
- Workflows grid: Inbox and calendar triage (Gmail, Calendar, Drive), Knowledge organization (Notion and local `.og` notes), Channel watch (Telegram, Slack, Discord, WhatsApp), Browser and report drafting.
- Governance matrix: Spend governance (hard caps before model calls), Audit trail (versioned plain-text `.og` changelogs), Credential safety (OS keyring, never loaded at startup), Prompt-injection defense (quarantine queue before memory writes).
- Scope note: Hachi is single-tenant by design and runs locally on each machine rather than as a hosted multi-tenant cloud service.

### ObjectGraph format (`/og`)

This page explains `.og` files for technical leads, skill authors, and researchers.

- Headline: Skills that read like plain text and route like an index.
- Subhead: Every `.og` skill opens with a 30-token routing table, loads only the node your task needs, and checks `::assertion` blocks before running learned steps.
- Interactive showcase: GPU raymarched SDF core with Volumetric, 4x4 Bayer dither, and ASCII modes, paired with a live `.og` node query router and token comparison bar.
- Verification callout: Run `uv run hachi skill benchmark` locally, inspect the conformance suite, or read arXiv `2604.27820`.

### Security and architecture (`/security`)

This page serves security reviewers, IT managers, and systems engineers.

- Headline: Guardrails enforced in code, never left to the prompt.
- Subhead: Permission checks, SSRF filtering, budget caps, and memory quarantine sit inside the call path on every turn.
- Interactive showcase: Exploded 3D isometric four-layer stack with live normal-flow, prompt-injection quarantine, and illegal-layer-import simulations.
- Controls table: Gateway auth (constant-time bearer token, localhost default), Safe default (`sandbox` when `device-permissions.og` is missing or malformed), Secrets (OS keyring resolved at call time), CI gates (`security-audit`, `pip-audit`, and secret scanning).

### Local memory (`/memory`)

This page shows how Hachi remembers across sessions while staying editable and inspectable.

- Headline: Memory stored in plain-text files you can read and edit.
- Subhead: Facts, episodic recall, and a bounded user profile live on your disk, tended by an append-only nightly gardener.
- Interactive showcase: 3D `.og` memory tunnel where visitors can trigger the append-only nightly gardener and approve quarantined external facts.

## Motion graphics placement and runtime budget

Use one signature motion graphic per narrative job so pages stay fast and focused.

- Run at most one active WebGL or 2D canvas animation loop inside the viewport at any moment.
- Pause every offscreen canvas with `IntersectionObserver` and pause all loops when `document.hidden` is true.
- Clamp `devicePixelRatio` to 1.75 for fragment shaders and 2.0 for 2D canvas scenes.
- Keep all headings, explanations, code samples, and links in semantic HTML DOM for accessibility and search indexing.
- Respect `prefers-reduced-motion: reduce` by rendering a calm static frame and unpinning scroll runways into standard sections.

## Verifiable trust proof

Skip generic enterprise logo walls and invented testimonials.
Earn credibility with verifiable artifacts:
- One-line reproducible benchmark command (`uv run hachi skill benchmark`).
- Published ObjectGraph v1.0 specification and conformance suite.
- Published research paper (`arXiv 2604.27820`).
- Open-source Apache-2.0 repository with visible CI gates and `SECURITY.md`.
