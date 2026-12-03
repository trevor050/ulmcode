<p align="center">
  <img src="packages/web/src/assets/lander/screenshot.png" alt="ULMCode terminal UI running a security operation" width="100%">
</p>

<p align="center">
  <a href="https://github.com/trevor050/ulmcode/actions/workflows/ulmcode-release-cli.yml">
    <img alt="Release workflow" src="https://img.shields.io/github/actions/workflow/status/trevor050/ulmcode/ulmcode-release-cli.yml?label=release&style=flat-square">
  </a>
  <a href="#license">
    <img alt="License" src="https://img.shields.io/badge/license-PolyForm%20Noncommercial%20%2B%20MIT%20upstream-2f81f7?style=flat-square">
  </a>
  <img alt="Runtime" src="https://img.shields.io/badge/runtime-Bun%201.3%2B-111827?style=flat-square">
</p>

# ULMCode

**ULMCode is an AI agent system for guided, authorized security operations (penetration testing).** It turns an agent chat into an operation system: plans become durable artifacts, long work runs through supervised lanes, evidence is normalized before it becomes a finding, and final reports must pass strict gates before handoff.

This is not a prompt pack, and not a reskin. It is a security operations system: the scheduler, operation artifacts, evidence pipeline, specialist agents and report gates are ULMCode's own.

## ULMCode's Own Layer, Measured

GitHub lists this repository as a fork of [anomalyco/opencode](https://github.com/anomalyco/opencode), and most of the commit history it shows is inherited from OpenCode. The numbers below count only ULMCode's work on `main`.

| Measure                                                     | Value                                                                    |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| Commits on `main` that are not in upstream OpenCode `dev`   | 396 (306 non-merge), first on 2026-02-09                                 |
| Files and lines in ULM-specific directories                 | 334 files, 73,709 lines                                                  |
| Net change against the last merged upstream OpenCode commit | 792 files changed, +114,121 / -2,201 lines                               |
| ...of which new files                                       | 590 files, 105,437 lines                                                 |
| ...of which edits to upstream files                         | 200 files, +8,684 / -1,893 lines                                         |
| ULM share of the core runtime source (`packages/opencode/src`) | 34,390 of 113,070 lines (about 30%)                                   |
| ULM share of all TypeScript in the repository               | about 77,000 of 583,000 lines (about 13%)                                |
| ULM tools registered in the runtime                         | 33, next to OpenCode's 16 built-in tools                                 |
| Specialist agents and modes                                 | 9 (2 primary, 7 subagents)                                               |
| Built-in security skills                                    | 11                                                                       |

How these were measured (2026-12-03, `main` at `b1cf68ff50`): commit counts are `git rev-list --count upstream/dev..origin/main` (with and without `--no-merges`). The line counts use `git diff --shortstat` and `--numstat` between `origin/main` and its merge base with upstream `dev` (`6d9539f469`, merged 2026-06-29), so they measure only what ULMCode adds or changes. "ULM-specific directories" are `packages/opencode/src/ulm`, `packages/opencode/test/ulm`, `packages/opencode/script/ulm-*.ts`, `tools/ulmcode-profile`, `tools/ulmcode-labs`, `tools/ulmcode-evals`, `tools/ulmcode-live-scenarios`, `tools/ulmcode-behavior-scenarios` and `docs/ulm-autonomy`, counted with `wc -l` over source, config and doc files. The last two rows say plainly that most of the repository is still the OpenCode harness.

## Why it is built on OpenCode

The hard part of agentic security work is not the chat loop. It is keeping a multi-day operation honest: durable plans, supervised long-running work, evidence before claims, and a deliverable that survives review. So ULMCode deliberately reuses [OpenCode](https://github.com/anomalyco/opencode)'s proven, open-source agent harness (the CLI, model provider connections, tool calling and sessions) instead of rebuilding one from scratch, and spends its effort on the security layer on top. Keeping that harness upstream-compatible also means ULMCode gets OpenCode's model and provider improvements for free. A V2 rewrite on OpenCode V2 is in progress.

ULMCode is developed by [Trevor Rosato](https://trevorrosato.com) and supported by [AenTech](https://aeneastech.com), which uses it on approved engagements.

## What ULMCode Adds To OpenCode

| Component            | OpenCode (the harness)                                                     | ULMCode (the security layer)                                                                                                                                                                       |
| -------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit of work         | A chat session.                                                            | An operation: a durable folder under `.ulmcode/operations/<id>/` with goal, plan, graph, checkpoints, evidence, findings, credentials index and deliverables. Sessions bind to one operation.        |
| Agents               | `build`, `plan`, `general`, `explore`, plus internal `compaction`, `title`, `summary`. | `pentest` (default primary operator), `action` (focused mode, replaces `build`), and 7 security subagents: `recon`, `person-recon`, `attack-map`, `validator`, `evidence`, `report-writer`, `report-reviewer`. |
| Tools                | 16 built-in tool modules: file, shell, search, web, LSP, task, todo, skill, question and plan.  | 33 operation, scheduling, evidence, finding, reporting, credential and preflight tools (listed under Features).                                                                                    |
| Planning             | Plan mode and a todo list.                                                 | Kickoff gates, Discovery Charters, duration-aware plans with phases, success criteria and time budgets, operation templates, stage gates.                                                           |
| Long-running work    | Foreground shell and subagent tasks.                                       | An operation graph of lanes, a scheduler, a detachable wall-clock daemon with locks and heartbeats, supervised command profiles, a work queue, stale-lane recovery and restartable background tasks. |
| Command execution    | Arbitrary shell, governed by the permission prompt.                        | A vetted manifest of 18 command profiles over 17 security tools, rendered from templates with quoted variables, with heartbeats, idle and hard timeouts, and expected artifacts.                   |
| Evidence             | None beyond the transcript.                                                | Evidence records, raw output capture, normalization into `evidence-index.json` and `leads.json`, and findings that must cite evidence to be validated.                                             |
| Reporting            | None.                                                                      | Report outline, styled HTML and PDF rendering, runtime summary, strict report lint, final operation audit and a manifest-checked handoff package.                                                  |
| Accounting           | Per-session token usage.                                                   | Per-operation model, token, cost, compaction and lane accounting, a budget governor and a fail-closed model route audit.                                                                           |
| Credentials          | Provider auth only.                                                        | An operation-scoped credential vault with redacted agent access, review submission and env materialization for supervised commands.                                                               |
| Domain knowledge     | General coding skills.                                                     | 11 K-12 security skills, 11 ULM slash commands, 9 operation templates and 17 synthetic vulnerable labs.                                                                                            |
| Surfaces             | TUI, web app, desktop app, HTTP server.                                    | Operation dashboards in the TUI, web app and desktop app, a `ulm` CLI command group and a `/ulm/operation` HTTP API with 19 endpoints.                                                                 |
| Profile              | User and project config discovery.                                         | An isolated install profile (`tools/ulmcode-profile`) with its own config directory, pinned model routes, an MCP allowlist and a runtime guard plugin.                                             |

## Features

### Operations and planning

- **Kickoff** (`src/ulm/pentest-kickoff.ts`): before planning, flags missing written authorization, rules of engagement, out-of-scope actions, scan-rate limits, allowed hours and destructive-action boundaries.
- **Discovery Charter and full plan** (`operation_plan`): runs of two hours or more start with an approved Discovery Charter, then a duration-aware plan with ordered phases, success criteria, assumptions, subagent policy, time budget execution blocks and a fixed reporting closeout.
- **Operation templates**: `single-url-web`, `external-k12-district`, `authenticated-webapp`, `internal-network`, `school-laptop-48h`, `cloud-posture`, `code-audit`, `report-only` and `benchmark-suite`, with trust levels (`guided`, `moderate`, `unattended`, `lab_full`) and scan profiles (`paranoid`, `stealth`, `balanced`, `aggressive`, `lab-insane`). Templates start from the app or the `/ulm/operation` HTTP API.
- **Graph and control** (`operation_schedule`, `operation_run`, `operation_next`, `operation_stage_gate`, `operation_strategy`): turns the plan into lanes with dependencies, model routes, budgets and expected artifacts, then advances it. Execution blocks become `planned_work_*` lanes with a minimum wall-clock runtime, so a lane cannot be checked off just by writing a note.
- **State and continuity** (`operation_status`, `operation_checkpoint`, `operation_resume`, `operation_recover`, `operation_board`): checkpoint ledger, restart briefs after compaction or restart, stale-work recovery and a read-only operation board. Fresh chats never inherit the newest operation from disk.

### Agents and skills

Agents (defined in `packages/opencode/src/agent/agent.ts`, prompts in `src/agent/prompt/`):

| Agent             | Mode     | Role                                                                                                   |
| ----------------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `pentest`         | primary  | Default operator. Runs stage-gated work, delegates to specialists, records checkpoints, enforces evidence-backed reporting. |
| `action`          | primary  | Focused mode for one-off tasks, small fixes, quick research and narrow security checks.                 |
| `recon`           | subagent | Scoped asset discovery, service mapping and hypothesis generation with saved evidence.                  |
| `person-recon`    | subagent | Authorized public K-12 people and role research that writes professional, engagement-relevant profiles. |
| `attack-map`      | subagent | Turns recon evidence into prioritized attack paths, validation queues and safe test plans.              |
| `validator`       | subagent | Validates or rejects candidate findings with repeatable evidence.                                       |
| `evidence`        | subagent | Normalizes raw outputs into durable evidence references and resumable handoffs.                         |
| `report-writer`   | subagent | Synthesizes the final report from operation artifacts, findings and evidence.                           |
| `report-reviewer` | subagent | Adversarial review of the final report: evidence coverage, sparse sections and handoff readiness.       |

Skills (in `tools/ulmcode-profile/skills/`). The default profile enables the six offensive skills; the five defensive skills ship with the profile and are disabled by its skill permission until an operator enables them.

| Skill                                      | Set       | Use                                                                                     |
| ------------------------------------------ | --------- | --------------------------------------------------------------------------------------- |
| `k12-recon-and-infrastructure-testing`     | pentest   | School recon, exposed service mapping, network discovery, web and infrastructure testing. |
| `k12-identity-and-privilege-escalation`    | pentest   | Identity, Active Directory, SaaS admin, MFA and privilege escalation assessment.          |
| `k12-agent-orchestration-and-quality`      | pentest   | Stage gates, delegation, checkpointing and evidence quality on long runs.                 |
| `k12-engagement-safety-and-change-control` | pentest   | Scope, non-destructive defaults, privacy, continuity and change control.                  |
| `k12-risk-mapping-and-reporting`           | pentest   | Turning validated evidence into findings, risk narratives and remediation plans.          |
| `k12-long-report-production`               | pentest   | Dense finding narratives and board-ready handoff when a report risks being thin.          |
| `k12-compliance-mapping`                   | defensive | Mapping findings to FERPA, CIS and NIST-style controls with evidence traces.              |
| `k12-phishing-defense`                     | defensive | Phishing simulation outcomes and email defense controls.                                  |
| `k12-detection-engineering`                | defensive | SOC detection coverage, alert noise and tuning recommendations.                           |
| `k12-incident-response`                    | defensive | Incident triage, evidence preservation and timeline reconstruction.                       |
| `k12-hardening-baseline`                   | defensive | Baseline hardening reviews and configuration drift analysis.                              |

Slash commands (in `tools/ulmcode-profile/commands/`): `/ulm-kickoff`, `/ulm-test-plan`, `/ulm-run-next`, `/ulm-resume`, `/ulm-supervise`, `/ulm-scheduler`, `/ulm-coverage`, `/ulm-report-draft`, `/ulm-report-render`, `/ulm-runtime-summary` and `/ulm-final-handoff`.

### Scheduler, lanes and daemon

- **`runtime_scheduler`** owns unattended progress: it reconciles background jobs into the graph, requeues stale claimed work, advances lanes and launches model lanes. Lane workers do not launch downstream lanes themselves.
- **`runtime_daemon`** wraps the scheduler for wall-clock runs with an operation-scoped lock, heartbeats and interval polling. It also runs detached from the CLI: `bun run --cwd packages/opencode ulm:runtime-daemon <operationID> --detach --json`.
- **`command_supervise`** launches a vetted command profile from `tools/ulmcode-profile/tool-manifest.json` in the background with stdout, stderr, heartbeat and command-plan artifacts, so long scans never block the model loop.
- **`operation_queue` and `operation_queue_next`** turn normalized leads into work units and return exact `command_supervise` parameters for them.
- **Background tasks** (`task` with `background: true`, `task_status`, `task_restart`): subagent lanes persist prompt, agent, operation and usage metadata and can be restarted after a crash.
- **Campaign loop**: when lanes finish while the goal window is still open, the scheduler runs a deterministic gap audit (`plans/gap-audit.json`) and expands the backlog with new lanes instead of stopping.
- **Preflight** (`tool_acquire`, `laptop_preflight`): validates local tools against the manifest and checks that an unattended laptop run is ready to launch.

### Evidence and findings

- **`evidence_record`** stores command output, HTTP observations, screenshots, files and notes as durable evidence before anything cites them.
- **`evidence_normalize`** converts supervised command output into evidence records plus unverified leads (`evidence-index.json`, `leads.json`).
- **`finding_record`** tracks findings as `candidate`, `validated`, `rejected` or `report_ready`. Validated and report-ready findings require evidence references; report-ready findings also need impact and remediation.
- **Context graphs** (`district_profile`, `identity_graph`, `person_profile`) hold district context, relationships between people, accounts, roles and systems, and professional person profiles.

### Reporting and gates

- **`report_outline`** builds a section budget from the operation ledger and validated findings.
- **`report_render`** writes styled HTML, PDF, README and manifest files under `deliverables/final/`.
- **`report_lint`** checks the checkpoint ledger, evidence-backed findings, sparse or placeholder content, stale generated files and manifest drift.
- **`operation_audit`** combines restart health, report lint and handoff checks into a final readiness audit. A deliverable needs a fresh passing audit, not a model saying it is done.
- **CLI gates**: `ulm audit <operationID>` and `ulm gate <operationID>`, plus `ulm:literal-run-readiness` for long daemon runs.

### Cost and context accounting

- **`runtime_summary`** records the model-call split, token and cost rollups, compaction pressure and repeated work for the operation.
- **`operation_governor`** checks model, budget, context and lane readiness before more autonomous work starts.
- **`ulm:model-route-audit`** is a fail-closed check that the profile, installed config, launch environment and operation graph all use the approved model routes.

### Safety and authorization guardrails

- Unattended command execution only accepts `non_destructive` profiles; the operation graph rejects raw shell in `non_destructive` lanes.
- Default, admin or vendor credential guessing in rendered commands is blocked unless the value comes from the operation credential vault.
- Attack chain records that claim destructive exploit execution are rejected.
- Raw credential secrets are rejected from leads and work queues and kept out of operation artifacts.

These are the controls ULMCode enforces in code. Target scope is not enforced at execution time; see [Security Model And Safe Deployment](#security-model-and-safe-deployment).

## Architecture

A run starts as a chat, becomes an operation, and ends as a gated package on disk. Every step writes to the operation folder, so any session, subagent or restarted process can pick the run back up from artifacts instead of chat history.

```mermaid
flowchart TD
  A["Operator request (TUI, desktop app or CLI)"] --> B["pentest agent in plan mode"]
  B --> C["Kickoff checks and Discovery Charter (operation_plan)"]
  C --> D["Duration-aware plan: plans/operation-plan.json"]
  D --> E["operation_schedule: plans/operation-graph.json"]
  E --> F["runtime_scheduler and runtime_daemon"]
  F --> G["Model lanes: background subagent tasks"]
  F --> H["Command lanes: command_supervise with manifest profiles"]
  H --> I["Raw output, heartbeats, command plans"]
  I --> J["evidence_normalize: evidence-index.json and leads.json"]
  J --> K["operation_queue: work-queue.json"]
  K --> H
  G --> L["evidence_record and finding_record"]
  J --> L
  L --> M["report_outline, report-writer, report_render"]
  M --> N["runtime_summary, report_lint, operation_audit"]
  N --> O["deliverables/final/"]
  F -.->|goal window still open| P["Gap audit and backlog expansion"]
  P -.-> E
```

Key directories:

| Path                                                        | What it holds                                                                    |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `packages/opencode/src/ulm/`                                | 48 modules: artifacts, operation graph, scheduler, daemon, governor, evidence normalizer, work queue, credentials, audits. |
| `packages/opencode/src/tool/`                               | ULM tool definitions next to OpenCode's built-in tools; wired in `registry.ts`.  |
| `packages/opencode/src/agent/`                              | Agent definitions and the ULM agent prompts.                                     |
| `packages/opencode/src/cli/cmd/ulm.ts`                      | The `ulm` CLI group: `list`, `status`, `resume`, `audit`, `gate`.                |
| `packages/opencode/src/server/routes/instance/httpapi/*/ulm.ts` | The `/ulm/operation` HTTP API: operations, templates, daemon control, final artifacts, credentials. |
| `packages/opencode/script/ulm-*.ts`                         | Daemon, preflight, readiness, harness, lab and probe scripts.                    |
| `packages/app`, `packages/desktop`, `packages/tui`          | Operation dashboards, chat-bound operation context, report preview.              |
| `tools/ulmcode-profile/`                                    | Isolated profile: config, skills, commands, tool manifest, runtime guard plugin, MCP launchers. |
| `.ulmcode/operations/<id>/`                                 | Runtime output: goals, plans, graph, checkpoints, evidence, findings, board, credentials index, deliverables. |

## Status

- `main` is the current ULMCode release line, built on OpenCode 1.x (upstream merged through 2026-06-29).
- A V2 rebuild on official OpenCode V2 is in progress on the [`ulmcode-two`](https://github.com/trevor050/ulmcode/tree/ulmcode-two) branch, pinned to upstream v2.1.3. It is not at feature parity with `main`. Its own README states that it supports finite approved graphs only, that Discovery Charters, automatic backlog renewal, school launch packets and stakeholder report templates are not yet supported, that its execution adapter accepts only loopback lab targets, and that live subscription login and long unattended runs have not been certified.

## Authorized Use Only

ULMCode is for security testing that the system owner has authorized in writing, inside an agreed scope. The tool manifest states that command profiles are starting points, not permission grants, and that operators still need written authorization and scope. Do not point it at systems you are not authorized to test.

## Security Model And Safe Deployment

ULMCode runs an AI agent that can execute shell commands and security tools with the privileges of the user who started it. It inherits OpenCode's security model: OpenCode's permission system is a user-experience feature, not a sandbox. The ULM profile also sets the default tool permission to `allow`, so tools run without per-call prompts during unattended work.

**What ULMCode enforces in code**

- Unattended `command_supervise` and the work queue only run `non_destructive` profiles from the vetted tool manifest. Destructive profiles are reserved for the `interactive_destructive` mode.
- Command templates are rendered with shell-quoted variables.
- Default or vendor credential guessing is blocked unless the credential comes from the operation vault.
- Credentials live in an operation-scoped vault. Secret values are stored outside the operation folder under `~/.local/share/ulmcode/storage` with `0600` file and `0700` directory permissions, and the agent sees redacted handles. Leads, work queues, artifacts and reports are checked for raw secrets.
- Long commands must run supervised, with heartbeats and idle and hard timeouts.
- Shell commands that broadly kill Node processes are blocked.

**What ULMCode does not enforce**

- **Target scope.** Scope, rules of engagement and out-of-scope actions are recorded at kickoff and in the plan, and agents are instructed to stay inside them. There is no runtime allowlist that blocks commands or requests to addresses outside the approved ranges.
- **Isolation.** There is no sandbox. The agent's shell, browser automation and MCP servers run as your user on the host.
- **Encryption at rest.** Vault secrets are protected by file permissions, not encrypted.
- **Egress control.** ULMCode does not restrict which hosts the machine can reach.

**What leaves the machine**

- Prompts, tool outputs, file contents and scan results that enter a session are sent to the configured model provider (OpenAI in the default profile).
- The default profile enables remote MCP servers for web search and research (`websearch` via Exa, `not_human_search`, `openregistry`), which receive the queries sent to them. Trim `OPENCODE_MCP_ALLOWLIST` to disable any you do not want.

**Recommended deployment**

- Run each engagement on a dedicated VM, container host or laptop, not a personal workstation, with no personal browser profiles, SSH keys or cloud credentials on it.
- Restrict network egress at the host or network layer to the approved target ranges plus the model provider and any MCP endpoints you keep.
- Put test credentials in `operation_credentials` only, use engagement-specific accounts, and rotate them after the engagement.
- Confirm that the client accepts the model provider's data handling for engagement data before you start.
- Keep any server or web UI bound to localhost; if you expose OpenCode's server mode, set `OPENCODE_SERVER_PASSWORD`.
- Review `deliverables/final/` and `deliverables/internal-review/` before sharing anything.

See [SECURITY.md](./SECURITY.md) for vulnerability reporting.

## The Product Bet

<p align="center">
  <img src=".github/readme/hero.svg" alt="ULMCode security operations layer" width="100%">
</p>

Most agentic pentest demos fail in the middle. They can narrate a scan, but they lose context, blur evidence, block on shell commands, overclaim findings, or produce reports that look like filler.

ULMCode makes the operation itself the source of truth.

| Instead of...        | ULMCode does this                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Chat-only plans      | Writes operation goals, Discovery Charters, full plans, schedules, checkpoints, and audits under `.ulmcode/operations/<id>/`. |
| One giant agent loop | Uses scheduler-owned lanes, background tasks, supervised commands, specialist agents, and restartable daemon runs.            |
| Findings from vibes  | Requires evidence references, validation state, normalized leads, and rejection paths for unsupported claims.                 |
| Thin final answers   | Generates a final package with HTML, PDF, manifest, findings JSON, evidence index, runtime summary, and operation audit.      |
| "Trust me, it ran"   | Stores heartbeats, command artifacts, cost/context accounting, stale-job metadata, and final gate results.                    |

## Operation Pipeline

<p align="center">
  <img src=".github/readme/operation-pipeline.svg" alt="ULMCode operation pipeline" width="100%">
</p>

The closeout is intentionally strict. A final answer is not a deliverable. A deliverable is a generated package with evidence links, parseable structured files, runtime accounting, and a fresh passing audit.

## Capability Map

<p align="center">
  <img src=".github/readme/capability-map.svg" alt="ULMCode capability map" width="100%">
</p>

## What Lives Where

| Path                    | Purpose                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| `packages/opencode`     | Core CLI/server/runtime, ULM tools, operation artifacts, agents, scheduler, daemon, report pipeline, tests. |
| `packages/app`          | Solid app UI, operation dashboards, chat-bound ULM panels, deliverables and credential views.               |
| `packages/desktop`      | Electron desktop shell and packaging for the ULMCode app.                                                   |
| `tools/ulmcode-profile` | Isolated ULM profile, compact skills, commands, guard plugin, model defaults, and tool manifest.            |
| `tools/ulmcode-labs`    | Manifest-driven synthetic vulnerable labs and replay targets.                                               |
| `tools/ulmcode-evals`   | Versioned harness scenarios for capability checks.                                                          |
| `docs/ulm-autonomy`     | Architecture decisions for long-running operations, evidence factories, report gates, and model governance. |

## Final Handoff Package

`deliverables/final/` is the human handoff folder generated from canonical operation artifacts.

| Artifact                       | Why it matters                                                     |
| ------------------------------ | ------------------------------------------------------------------ |
| `report.pdf` and `report.html` | Stakeholder-ready report and styled source render.                 |
| `findings.json`                | Structured validated/reportable findings.                          |
| `evidence-index.json`          | Evidence references and reverse links.                             |
| `executive-summary.md`         | Leadership-ready summary.                                          |
| `technical-appendix.md`        | Implementation details, validation notes, and remediation context. |
| `operator-review.md`           | Internal operator handoff, limitations, and review notes.          |
| `runtime-summary.md`           | Model, cost, compaction, task, and blind-spot accounting.          |
| `manifest.json`                | Canonical file inventory and integrity anchor.                     |

Report gates reject sparse reports, stale generated files, unsupported findings, placeholder padding, missing runtime summaries, manifest drift, and credentialed plans without a submitted redacted credential review.

## Quick Start

```bash
bun install
bun run dev          # ULM CLI/runtime
bun run dev:web      # web app
bun run dev:desktop  # desktop app
```

Install and verify the isolated ULM profile:

```bash
tools/ulmcode-profile/scripts/install-profile.sh
tools/ulmcode-profile/test-profile.sh
```

The root `test` script intentionally exits early. Use package-level checks from the package you are changing.

## ULM Commands Worth Knowing

```bash
# Fast lifecycle smoke test
bun run --cwd packages/opencode test:ulm-smoke

# Profile skills and supervised command manifest
bun run --cwd packages/opencode test:ulm-skills
bun run --cwd packages/opencode test:ulm-tool-manifest

# Synthetic lab replay and target services
bun run --cwd packages/opencode test:ulm-lab
bun run --cwd packages/opencode test:ulm-lab-target

# Harness tiers
bun run --cwd packages/opencode test:ulm-harness:fast
bun run --cwd packages/opencode test:ulm-harness:chaos

# Long-run owner
bun run --cwd packages/opencode ulm:runtime-daemon <operationID> --duration-hours 20 --detach --json

# Literal readiness after daemon work
bun run --cwd packages/opencode ulm:literal-run-readiness <operationID> --strict --json
```

## Operational Rules

ULMCode is built for scoped, authorized work.

- Unattended command profiles default to `non_destructive`.
- Commands expected to exceed two minutes should run through `command_supervise`, background tasks, the scheduler, or the daemon.
- Authorized credentials belong in `operation_credentials`; raw secrets should not appear in chat, operation memory, reports, command text, task metadata, or final deliverables.
- Findings are not report-ready until they have evidence references and validation state.
- K-12 people and organization recon must stay professional, scoped, and engagement-relevant.

## Model And Profile Defaults

The ULM profile is intentionally isolated from a general OpenCode setup.

- Default operation agent: `pentest`
- Focused one-off mode: `action`
- Primary reasoning/reporting route: `openai/gpt-5.5`
- Quick recon/evidence route: `openai/gpt-5.4-mini-fast`
- Bundled profile surfaces: compact K-12 security skills, ULM commands, runtime guard plugin, and tool manifest
- Excluded from the ULM profile by design: personal OpenCode agents, unrelated MCPs, broad model-routing plugins, and the Claude Code bridge plugin

## Testing And Verification

The test layers check different things. Most of them are deterministic and do not call a model.

| Layer                     | Command                                                                                                   | What it exercises                                                                                                                                                               | Calls a model |
| ------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Unit and integration      | `bun test` in `packages/opencode` (ULM tests in `test/ulm/` and `test/tool/`)                             | Real ULM code paths against temporary directories: artifact writers, graph and scheduler logic, work queue, evidence normalizer, credential redaction, report gates, HTTP API. | No            |
| Lifecycle smoke           | `test:ulm-smoke`                                                                                          | Drives the artifact pipeline end to end in a temporary worktree: plan, evidence, finding, outline, render, lint, audit.                                                         | No            |
| Lab replay                | `test:ulm-lab`                                                                                            | Replays recorded evidence and findings for the 17 synthetic labs through the pipeline.                                                                                          | No            |
| Lab targets               | `test:ulm-lab-target`                                                                                     | Starts synthetic lab services on `127.0.0.1` and sends real HTTP requests to confirm the planted behaviors.                                                                     | No            |
| Manifest and skills       | `test:ulm-tool-manifest`, `test:ulm-skills`, `tools/ulmcode-profile/test-profile.sh`                      | Validates the command manifest, profile skills and profile install.                                                                                                              | No            |
| Harness tiers             | `test:ulm-harness:fast`, `:full`, `:chaos`, `:overnight`                                                  | Structural contract checks: required files exist, expected functions and strings appear in source, enough lab manifests exist. The scorecard scenario reports fixed passing values. This tier does not exercise runtime behavior. | No            |
| Behavior and live probes  | `ulm:behavior-probe`, `ulm:live-operation-probe`                                                          | Runs the real agent loop against a configured model and records transcripts for review. Opt-in, needs provider credentials, not run in CI.                                    | Yes           |
| Long-run readiness        | `ulm:burnin`, `ulm:wall-clock-canary`, `ulm:literal-run-readiness`                                        | Burn-in is accelerated and is not wall-clock proof. The canary runs in real time. Literal readiness checks daemon heartbeat and log continuity, work proof and a fresh audit for a real run. | Depends on the run |

Core typecheck: `bun run --cwd packages/opencode typecheck`.

CI status: there is currently no passing required check on this repository. The `ulm-harness` workflow (which ran the structural harness tier) was disabled by GitHub for inactivity after its last run on 2026-08-28, and the inherited `test` workflow targets runners that are not available here. Run the commands above locally before merging.

## Relationship To OpenCode

ULMCode is a customized fork of [OpenCode](https://github.com/anomalyco/opencode). It keeps the OpenCode client/server architecture, TUI/app foundation, provider integrations, and development ergonomics, then adds ULM-specific security operation workflows on top. ULMCode is independent and is not affiliated with the OpenCode maintainers.

Some package names, internal paths, and upstream localized README files still use OpenCode naming. The canonical ULM-facing README is this file.

## Releases

The repository includes a ULM release workflow for CLI assets, profile skill bundles, Homebrew tap publishing, and desktop packages:

```text
.github/workflows/ulmcode-release-cli.yml
```

For local fork builds, the updater can be pointed at this repository:

```bash
ULMCODE_GITHUB_REPO=trevor050/ulmcode ulmcode upgrade
```

## Contributing

Good contributions preserve the operation contract:

- Keep operation truth in durable artifacts.
- Add or update tests for new ULM tools, routes, report gates, or scheduler behavior.
- Prefer structured outputs over parsing human text where tools support it.
- Run package-level checks from the package you changed.
- Update the nearest `AGENTS.md` only when future agents genuinely need the lesson.

Start with [CONTRIBUTING.md](./CONTRIBUTING.md), then read [AGENTS.md](./AGENTS.md) before making repo-wide changes.

## License

This repository contains code under two licenses.

- **ULMCode's own additions** are licensed under the [PolyForm Noncommercial License 1.0.0](./LICENSE), copyright Trevor Rosato. Noncommercial use, including personal, research, educational and nonprofit use, is permitted under its terms.
- **Code inherited from OpenCode** remains under OpenCode's [MIT license](https://github.com/anomalyco/opencode/blob/dev/LICENSE) (copyright 2025 opencode). The MIT text also ships in `packages/ui/LICENSE` and `packages/http-recorder/LICENSE`. Upstream code can still be used under MIT from the OpenCode project. Files ULMCode inherited from OpenCode can be identified with git history against upstream (see [ULMCode's Own Layer, Measured](#ulmcodes-own-layer-measured)).
- **Commercial use** of ULMCode, including resale or offering paid services such as commercial penetration testing with it, requires a separate written commercial license from the licensor.
