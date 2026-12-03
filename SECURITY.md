# Security Policy

ULMCode is an AI agent system for authorized penetration testing, built on the [OpenCode](https://github.com/anomalyco/opencode) agent harness. This policy covers ULMCode's own code in this repository. The full security model and deployment guidance are in the README under [Security Model And Safe Deployment](./README.md#security-model-and-safe-deployment).

## Supported Versions

| Version                                   | Supported                 |
| ----------------------------------------- | ------------------------- |
| `main` (current release line)             | Yes                       |
| `ulmcode-two` (V2 rebuild, in progress)   | Best effort, not released |
| Older branches and release tags           | No                        |

## Reporting A Vulnerability

Report vulnerabilities privately through GitHub's [Report a vulnerability](https://github.com/trevor050/ulmcode/security/advisories/new) form on this repository. Do not open a public issue with vulnerability details.

If the private reporting form is not available, open a public issue that only asks for a private contact channel, without technical details.

Please include:

- the affected commit or release,
- the component (for example the credential vault, `command_supervise`, the `/ulm/operation` HTTP API, a report gate),
- reproduction steps you have run yourself, and
- the impact you observed.

Reports are handled by the maintainer on a best-effort basis. You will get an acknowledgement, and fixes will be coordinated before any public disclosure.

Vulnerabilities in code inherited unchanged from OpenCode should also be reported to the OpenCode project through its own security policy.

## In Scope

Examples of issues we want to hear about:

- Raw credential secrets leaking from the operation credential vault into chat, operation artifacts, work queues, task metadata, logs or final deliverables.
- A way to run a profile that is not `non_destructive` through unattended `command_supervise`, the work queue or the scheduler.
- Command injection through command profile template variables.
- Bypasses of the credential-guessing block or of report and audit gates that let unsupported findings reach `deliverables/final/`.
- Authentication or authorization flaws in the `/ulm/operation` HTTP API or the credential vault page.
- File permission problems in credential storage.

## Out Of Scope

- **No sandbox.** ULMCode, like OpenCode, does not sandbox the agent. The permission system is a user-experience feature, and the ULM profile allows tools by default for unattended work. Use a dedicated VM, container or machine for isolation.
- **Target scope.** ULMCode records scope and rules of engagement but does not enforce a network allowlist at runtime. Restrict egress at the host or network layer.
- **Model provider and MCP data handling.** Content sent to the configured model provider or to MCP servers is governed by those services.
- **Local configuration.** Users control their own config and profile files.
- **Findings about systems you tested with ULMCode.** Those belong to the system owner, not this project.

## Security Model Summary

ULMCode enforces in code:

- unattended execution only through vetted `non_destructive` command profiles in `tools/ulmcode-profile/tool-manifest.json`,
- shell-quoted rendering of command template variables,
- a block on default or vendor credential guessing unless the value comes from the operation vault,
- an operation-scoped credential vault with redacted agent access, secrets stored with `0600` file and `0700` directory permissions outside the operation folder, and checks that keep raw secrets out of leads, work queues, artifacts and reports,
- supervised long-running commands with heartbeats and timeouts, and
- a block on shell commands that broadly kill Node processes.

ULMCode does not provide process isolation, runtime target scope enforcement, encryption of vault secrets at rest, or egress control. Recommended deployment: a dedicated engagement VM or machine without personal credentials, network egress limited to approved targets plus required provider endpoints, engagement-specific test credentials stored only in `operation_credentials` and rotated afterward, and services bound to localhost.

## Authorized Use

Use ULMCode only against systems you are authorized in writing to test, within the agreed scope.
