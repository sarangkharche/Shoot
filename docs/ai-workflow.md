# Working with a coding agent

Start with [AGENTS.md](../AGENTS.md). Use [the architecture map](architecture.md) to find an owner and [the extension guide](extending.md) for established patterns. Read only the task relevant guides and source.

## Give a new agent this prompt

```text
Work in this Shoot repository. Read AGENTS.md first and run npm run context.
Before editing a file, read applicable AGENTS.md files from the repository root
through that file's parent directories. Inspect current source and existing changes.

Task: [Describe the requested outcome and acceptance criteria.]

Preserve the current design and architecture unless this task explicitly changes them.
Use existing components and patterns. Ask about material uncertainty instead of
inventing product behaviour. Implement the requested work and run the required checks.
Report observed results, remaining uncertainty and whether changes are local or published.
```

Replace the task sentence with a concrete outcome. A useful request includes the route, desired behaviour, states that matter and any reference. Do not paste a whole repository or credentials into a prompt.

## Why the guidance has layers

The root rules hold shared constraints and route an agent to task context. Scoped `AGENTS.md` files hold local contracts. The architecture map explains current relationships. Existing source supplies examples. Tests supply executable feedback.

This keeps initial context small without hiding local rules. Read ancestor guidance explicitly before editing. Do not assume every tool automatically loads a newly discovered scope. Scope files supplement the root and task. They do not grant permission for unrelated changes.

Keep one canonical instruction in the narrowest useful place. Update references and examples when code moves. Resolve factual drift against current source while preserving the user's requirements. A faulty implementation is not a reason to rewrite a requirement to match the fault.

## Tool entry points

| Tool or handoff | Repository entry | Limit |
| --- | --- | --- |
| Codex | [AGENTS.md](../AGENTS.md) and applicable scopes | Discovery depends on launch directory and configuration. Ask the tool which instructions it loaded. |
| Cursor | The same root and scoped `AGENTS.md` files | No duplicate Cursor rule set is needed. Confirm active tool settings. |
| Claude Code | [CLAUDE.md](../CLAUDE.md) imports the root rules | The compatibility import supplies the root. Follow explicit scope discovery for nested rules. |
| Copilot | [Repository entry](../.github/copilot-instructions.md) points to the root and scopes | Support differs by feature. Check the instruction references shown by the client. |
| Another LLM with file access | The prompt above and [llms.txt](../llms.txt) | Provide repository access and the starting file. A filename alone does not load context. |

Adapters contain pointers rather than another policy copy. They do not change permissions, models, providers or editor settings. Their syntax and references are checked locally. Actual behaviour in every client has not been exercised.

The repository `llms.txt` is a concise navigation index inspired by the documentation proposal. It is kept with the source and is not published as a website endpoint by the build. A future public documentation site needs reachable Markdown URLs before advertising public discovery.

Primary references: [Codex instruction discovery](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [Cursor rules](https://cursor.com/docs/rules), [Claude memory and imports](https://code.claude.com/docs/en/memory), [Copilot repository instructions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions) and [the llms.txt proposal](https://llmstxt.org/). Recheck these when changing an adapter. Local client versions and settings can differ.

## Common task recipes

### Add or remove a dashboard section

1. Read [dashboard guidance](../src/dashboard/AGENTS.md), [the registry](../src/dashboard/section-registry.tsx) and [SectionProps](../src/dashboard/types.ts). Follow [Projects](../src/dashboard/sections/projects.tsx).
2. Use the registry for metadata and `go` for navigation. Do not maintain another list of section ids in a sidebar or palette.
3. Build with supported Arc props and a matching explicit skeleton. Handle loading, empty, failed, refreshing and confirmed mutation states.
4. For removal inspect contextual actions in Overview, Checklist, the account menu and phone navigation. Remove references deliberately.
5. Verify direct URLs, refresh, Back and Forward, phone access and query opened dialogs. Run the runtime gate and inspect the rendered result.

### Rebrand or change appearance

1. Read [the design contract](design-spec.md), [the palette roles](palette.md) and [the token source](../src/theme/arc-scope.css). Preserve roles and scale while applying the requested change.
2. Name and resource links live in [brand config](../src/brand/config.ts). The mark, favicon and initial HTML metadata are separate assets. The first paint background colours are also in [index.html](../index.html) and must agree with palette changes.
3. Search for literal product copy before claiming a complete rename. Landing alt text and footer, Settings support copy, package identity and clone instructions need review. Use `rg -n 'Shoot|shoot' src public index.html package.json README.md` and inspect the results. Do not blindly rename storage keys or change persisted data without a migration. Captured screenshots contain their own branding.
4. Shared control changes belong in the control. Do not copy markup, scatter raw colours through pages or load foundation as another token source.
5. Inspect light and dark modes, first paint, initial metadata, keyboard focus, long labels and phone layout. Run contrast and skeleton checks. Check the interactive landing preview when the shared Overview changes.

### Add a real data collection

1. Read [data guidance](../src/data/AGENTS.md), [DataAdapter](../src/data/types.ts) and [the connected adapter](../src/data/supabase-adapter.ts).
2. Define shape, ownership and units. Ask about missing product decisions. Extend the contract and each supported implementation together.
3. Add shared resource state deliberately. Preserve independent errors, reload coalescing and confirmed write updates. Do not bypass the adapter with a query from a section.
4. Prepare schema changes under [database rules](../supabase/AGENTS.md). The initial migration is not an upgrade for an existing database.
5. Test demo persistence, malformed or unavailable storage, partial failures and mutation recovery. Record pending hosted isolation checks separately.

### Change accounts or password recovery

1. Read [auth guidance](../src/auth/AGENTS.md), [the provider](../src/auth/auth.tsx), [account forms](../src/auth/AuthPage.tsx) and [auth tests](../tests/auth.spec.ts).
2. Preserve explicit recovery intent and accurate account state. An existing signed in session alone does not authorize recovery.
3. Keep bootstrap errors, action failures and device only sign out outcomes distinct. A retry must repeat the operation its label promises.
4. Use isolated auth mocks for regressions. Actual confirmation, resend and recovery email need [hosted verification](backend-verification.md) on an authorized disposable project.

### Refresh actual dashboard screenshots

1. Read [landing guidance](../src/landing/AGENTS.md). Use an isolated browser context with no real account or saved customer data. Ensure intentional demo mode.
2. Run `npm run capture:dashboard`. It starts an isolated local demo server, opens the real demo action and dismisses the existing checklist and reminder through their controls.
3. The command waits for data, fonts and the chart, captures the recorded viewports in both themes and checks PNG dimensions. Do not use a hand drawn approximation or a generated image.
4. Review matching files and their recorded dimensions in [public/images](../public/images/). Update the capture script deliberately if a product change alters the source screen.
5. Inspect the optional captures at their recorded sizes. The landing now renders the actual Overview section. Check its date controls, chart, sample isolation and lack of page overflow in both themes.

### Investigate a bug

1. Reproduce the behaviour and read relevant source and tests. Separate observed facts from assumptions.
2. Trace the owner using the map. Capture minimal useful evidence. Do not dump credentials, environment files or customer payloads into a report.
3. Fix the shared cause. Add a focused regression for meaningful logic. Avoid tests that repeat implementation details or unrelated rewrites.
4. Run the focused check then the applicable gate. A new failure is a reason to investigate, not to remove assertions or loosen a baseline.

### Review a change

1. Read the task, current diff, applicable guidance and changed callers. Check actual state rather than trusting an earlier summary.
2. Look for invented behaviour, component bypasses, styling drift, duplicate registries, direct SDK access, stale shared state and misleading sample claims.
3. Check acknowledgement, pending, completion and recovery. Inspect narrow widths and keyboard access for visible changes.
4. Report concrete defects with a source location, realistic trigger and consequence. Distinguish local tests, CI, hosted validation and deployment evidence.

## Verification

Use scripts from [package.json](../package.json). `npm run context` prints current package facts and available scripts without reading credentials. Do not invent a lint command or claim a planned check ran.

| Check | What it establishes | What it does not establish |
| --- | --- | --- |
| `npm run check:docs` | Supported local link, anchor, command and instruction size checks | Every factual claim, external URL or Markdown syntax |
| `npm run check:boundaries` | Specific import, reexport and literal dynamic import restrictions | Security, arbitrary runtime indirection or a complete dependency graph |
| `npm run check:reference` | Gallery coverage, existing source paths and complete TSX examples against actual component types | Execution of every example or hosted integration |
| `npm run test:unit` | Node fixtures including configuration and guidance tooling | Browser rendering or hosted service behaviour |
| `npm run test:browser` | Isolated browser behaviour with demo data and auth mocks | Actual email delivery, physical devices or every browser engine |
| `npm run build` | Public configuration guard, types and production assets | Hosted routing or backend readiness |
| `npm run check:preview` | Local built routes, real entry script and missing asset responses | Deployment host rewrite configuration |
| `npm run check:contrast` | Supported rendered roles and isolated Arc states in both themes and all eight accents | All custom consumers, physical devices or complete accessibility conformance |
| `npm run capture:dashboard` | Six actual local demo captures with checked dimensions | Hosted behaviour or visual approval of the captured page |
| `npm run check:skeletons` | Marked loading and content boxes at representative widths | Every possible text length or dataset |
| `npm run check:quick` | Docs, boundaries, unit tests and the typed production build | Browser behaviour, responsive layouts or hosted delivery |
| `npm run check` | The complete release checks | Hosted delivery, schema compatibility or publication |

GitHub Actions runs once per pull request and on pushes to `main`. New commits cancel obsolete runs for the same pull request or branch. Core checks and three browser groups run independently. The final `quality` check requires every group to succeed, including the full behaviour, contrast and skeleton coverage. This reduces elapsed waiting without removing tests. Parallel runners can increase runner minutes per run. `npm run check` remains the complete sequential local gate. The workflow can also be started manually.

Documentation only needs its documentation check. Guidance tooling needs fixtures and both new checks. Routine runtime edits use `npm run check:quick` plus tests focused on the changed behaviour. Use the full gate for releases and broad auth, data, shared control or theme changes. Do not repeat successful checks without a relevant change or failure. Visible work also needs rendered review at relevant desktop, tablet and phone sizes in both themes. Read [test guidance](../tests/AGENTS.md) for server and artifact isolation.

Use [the component reference](component-reference.md) when selecting controls or reading a component API. The gallery's Usage and code disclosure and the public `/reference/index.md`, `/reference/components.json` and `/llms.txt` endpoints share maintained source. Build generation checks their examples against the current component types. Load the relevant entry rather than all references for a small change.

If browser tests time out on a busy machine, inspect the failure and host load before changing code. Reproduce with `npm run test:browser -- --workers=1 --output=.playwright-cli/serial-results` to reduce concurrency while preserving assertions and timeouts. Record both outcomes. A passing serial run does not turn a failed parallel gate into a passing one.

The boundary check uses explicit architectural owners. Change those owners only for an authorized architecture change and review the rule update with it. Computed imports, reflective access, network calls outside these module forms and every possible credential leak are outside that static check. Keep source review and backend access controls.

The documentation checker supports a bounded subset. Keep instruction links simple and repository relative. Avoid hiding important references in generated HTML, complex syntax or giant copied context dumps. A passing checker does not show that an agent read the files.

## Task and handoff record

For substantial work keep a short record in the conversation or the project's tracking location. Do not create a permanent task file for every small edit.

```text
Outcome and acceptance criteria:
Authorized scope and references:
Applicable guidance and source owners:
Current state and changes already present:
Decision or uncertainty that affects implementation:
Files changed and shared contracts affected:
Commands actually run and observed results:
Rendered or hosted evidence, with its limits:
Remaining work and the next concrete step:
Local, committed, pushed or deployed state:
```

At a restart preserve this record and the actual working tree. The next agent must inspect current files and status again. Do not infer permission from a vague handoff or describe an interrupted task as complete.

One agent is enough for a focused change. For independent parallel work assign file ownership and a shared contract. Helpers must preserve other edits. The integrating agent owns final source review and verification. A separate reviewer is useful for substantial auth, data or architectural changes. Shoot does not require a permanent swarm or extra agent service.

## Check onboarding after a structural change

Give a fresh agent only the repository location, startup instruction and concrete questions. Ask it to locate section registration, the loaded palette, data boundaries, sample capabilities, recovery limits and required checks. Require source citations. Compare its answers against current source instead of feeding it the expected map.

Fix gaps in the instructions or references. One successful onboarding exercise does not promise every model will obey every rule. Guidance helps behaviour. Mechanical checks protect specific regressions. Runtime permissions and database policies remain separate controls.
