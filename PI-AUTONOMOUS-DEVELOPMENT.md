# Autonomous development with Pi: setup notes

> A chat assistant's answer from December 2026 about setting up Pi, a coding agent, for long autonomous runs. It is kept here as reference. This site doesn't use Pi, and the recommendations haven't been fact-checked.

Yes. Skills, context management and goal persistence are three of the most important things to get right with Pi.

However, I would keep the setup relatively simple. Installing 30 extensions and 100 skills can actually make your agent less effective.

After checking the latest Pi documentation and available packages, I would configure yours as follows.

## 1. Best skills for software development

### Superpowers

*My first choice for engineering skills*

[GitHub repository](https://github.com/obra/superpowers)

This is a comprehensive software development methodology designed specifically for AI coding agents. It now officially supports installation into Pi.

Its most valuable skills include:

| Skill | What it improves |
| --- | --- |
| `systematic-debugging` | Root-cause investigation |
| `verification-before-completion` | Preventing false completion claims |
| `test-driven-development` | Software correctness |
| `writing-plans` | Implementation planning |
| `requesting-code-review` | Independent quality review |
| `subagent-driven-development` | Coordinated implementation |
| `using-git-worktrees` | Isolated parallel development |
| `brainstorming` | Requirements and design exploration |
| `executing-plans` | Structured implementation |

Installation:

```sh
pi install git:github.com/obra/superpowers
```

One qualification: Superpowers includes interactive planning and approval workflows. Since you want maximum autonomy, I would selectively use its debugging, testing, verification and review skills rather than blindly combining all its workflows with GLLA.

Let GLLA own the goal and orchestration. Let Superpowers improve the engineering methodology.

### Other skills worth having

| Skill | Priority |
| --- | --- |
| Frontend design | High for UI development |
| Browser-based application testing | High |
| Debugging | Essential |
| Software architecture | High |
| Security review | High for production applications |
| Performance profiling | Medium |
| Accessibility testing | Medium-high |
| Dependency and library research | High |
| Git and code review | High |

I would aim for 10–15 carefully selected, high-quality skills, not hundreds.

Pi uses progressive disclosure: initially, the model receives skill names and descriptions, and the full skill instructions are loaded when relevant. This helps avoid unnecessary context consumption.

## 2. Can Pi work in one session for several days?

Yes, potentially. But keeping one enormous conversation active for several days is not the ideal strategy.

There are three different things to understand:

| Concept | Can it last for days? |
| --- | --- |
| Pi terminal process | Yes, subject to machine and provider availability |
| Persistent Pi session | Yes |
| Single uncompressed model context | No, it has a finite capacity |
| Persistent project goal | Yes, with appropriate orchestration and state |

You want one persistent goal, not necessarily one persistent model context.

### Why long sessions degrade

As the agent continues working, it accumulates:

- Previous reasoning.
- Source code from file reads.
- Tool results.
- Test failures.
- Build logs.
- Superseded plans.
- Previous architectural discussions.

Even with a large context window, this can increase cost and latency, distract the model and eventually cause important requirements to lose prominence.

### How a long-running agent should manage context

The goal persists while active context is periodically reduced.

Pi already has built-in automatic compaction, which summarizes older conversation history and retains recent messages. The original session history remains stored on disk.

But compaction alone cannot guarantee that every original requirement survives accurately.

## 3. GLLA already addresses goal drift

After investigating GLLA’s latest implementation in more detail, I think this extension is particularly well suited to your needs.

Its current documentation describes:

- Persistent objectives stored separately from conversational summaries.
- Persistent task lists and acceptance criteria.
- Automatic compaction at safe execution boundaries.
- Reconstruction of the agreed objective after compaction.
- Independent completion audits.
- Recovery from provider failures and interrupted sessions.
- Requiring confirmation for proposed objective changes.

Tasks that fail verification can return to implementation rather than being marked complete.

The project state is stored by default under:

```text
<project>/.pi-glla/
```

This means the original project objective isn’t dependent entirely on what the model happens to remember.

This is why I would choose GLLA over a basic Ralph Loop or a simple /goal extension for your particular requirements.

### Configure it properly

Inside Pi:

```text
/glla
```

The current version provides an interactive settings interface with sections for the main agent, auditor, compactor, subagents, recovery and stall prevention.

I would start with:

| Setting | My recommendation |
| --- | --- |
| Main agent | Latest Claude Opus |
| Main reasoning | High or maximum |
| Auditor model | Strong independent model |
| Auditor reasoning | High |
| Compaction target | Experiment with 80,000–120,000 tokens for large-context models |
| Persistent state | Project directory |
| Auto-resume | Enable in dedicated autonomous workspaces |
| Retry limits | Enabled |
| Stall detection | Enabled |
| Objective changes | Require confirmation |
| Vision assistance | Enable for UI projects |

These token thresholds are my suggested starting values, not scientifically established optimums or official GLLA defaults.

## 4. Native Pi context configuration

Your global settings are located at:

```text
~/.pi/agent/settings.json
```

I would initially retain Pi’s documented default compaction settings:

```json
{
  "defaultThinkingLevel": "high",
  "compaction": {
    "enabled": true,
    "reserveTokens": 16384,
    "keepRecentTokens": 20000
  }
}
```

Merge these settings into your existing configuration rather than replacing the entire file.

- **Reserved context:** 16,384. Tokens available before compaction is triggered.
- **Recent context retained:** 20,000. Tokens retained without summarization.

Pi also supports per-model compaction overrides, allowing you to trigger compaction earlier for models with particularly large context windows.

I would let GLLA supervise earlier compaction and retain native Pi compaction as a safeguard.

[Official compaction documentation](https://docs.earendil.com/pi/latest/compaction)

## 5. Should you install a memory extension?

There are several interesting options now.

### pi-session-memory

*My optional memory recommendation*

```sh
pi install npm:pi-session-memory
```

The extension offers:

- SQLite-backed search of past Pi sessions.
- Retrieval of details lost from active context during compaction.
- Searching previous decisions.
- Recovering historical tool results.
- Cross-session knowledge retrieval.

Its latest published version in the retrieved package listing was released December 19.

[Package](https://pi.dev/packages/pi-session-memory)

### pi-persistent-intelligence

This is a more sophisticated long-term memory system that supports governed memory, retrieval, curated knowledge and project conventions.

[Package](https://pi.dev/packages/pi-persistent-intelligence)

I would consider it later if Pi frequently forgets preferences or engineering decisions across different projects.

### pi-agent-handoff

A particularly interesting extension published very recently:

```sh
pi install npm:pi-agent-handoff
```

It enables an agent to prepare a handoff, automatically move into a fresh session and resume work from the saved brief.

[Package](https://pi.dev/packages/pi-agent-handoff)

However, I would not install this immediately alongside GLLA. Both affect long-running session behavior, and I haven’t verified their interoperability.

### My memory recommendation

| Memory requirement | Solution |
| --- | --- |
| Current session | Native Pi |
| Context compression | Native Pi |
| Goal persistence | GLLA |
| Task progress | GLLA |
| Previous session retrieval | Optional pi-session-memory |
| Permanent project knowledge | Markdown files and Git |
| Automatic fresh-session handoff | Optional pi-agent-handoff, after compatibility testing |

You don’t need a vector database or external RAG system for ordinary personal software development.

## 6. How I would prevent goal mutation

Maintain an authoritative specification outside the conversation.

For every substantial project, create:

```text
my-project/
├── AGENTS.md
├── SPEC.md
├── ARCHITECTURE.md
├── PROGRESS.md
└── .pi-glla/
```

| File | Responsibility |
| --- | --- |
| `AGENTS.md` | Engineering rules |
| `SPEC.md` | Original requirements |
| `ARCHITECTURE.md` | Technical decisions |
| `PROGRESS.md` | Completed work and outstanding issues |
| `.pi-glla/` | Persistent goal and execution state |

Then add these instructions to your global AGENTS.md:

```markdown
## Long-running context and memory
- Treat the original user-approved specification and
  acceptance criteria as authoritative.
- Never redefine the original goal to match the work completed.
- Do not remove or weaken acceptance criteria without
  explicit user approval.
- Store important architectural decisions and project progress
  in repository files rather than relying on conversation history.
- After context compaction or session recovery, reread the
  original specification and current project progress.
- Use fresh-context subagents for independent verification.
- Treat plans and progress notes as mutable, but requirements
  as fixed unless the user approves a change.
- Before declaring completion, compare the actual running
  software against every original acceptance criterion.
- If progress stalls, change the implementation strategy,
  not the goal.
```

These instructions are a behavioral safeguard. They are not as reliable as immutable requirements, tracked acceptance criteria and independent executable tests.

## 7. My final Pi setup

| Tool | Role | Priority |
| --- | --- | --- |
| Pi CLI | Minimal coding runtime | Essential |
| GLLA | Persistent goal and autonomous verification loop | Essential |
| Pi Subagents | Fresh-context specialists and parallel development | Recommended |
| Superpowers | Selected high-quality engineering skills | Recommended |
| Pi Session Memory | Search and retrieve historical context | Optional |
| Playwright | Independent browser testing | Recommended |

One refinement from my previous recommendation: GLLA’s latest documentation specifically recommends the pi-subagents package as its optional companion. For the safest integration starting point, I would choose that over installing a different subagent implementation.

```sh
pi install npm:pi-goal-list-loop-audit
pi install npm:pi-subagents
```

You can then selectively add Superpowers skills. Avoid installing two competing subagent providers or two goal orchestrators.

The latest GLLA listing also identifies version 0.41.8 as MIT-licensed, whereas an older version I previously found was AGPL-licensed.

## Bottom line

Keep Pi simple, but make its goal management and quality verification sophisticated.

I would absolutely allow it to work on a project for 24–48 hours in an isolated environment, with persisted requirements, automatic compaction, bounded retries, fresh-context reviewers and appropriate spending limits.

I would not expect uninterrupted speed or perfect reasoning throughout one giant conversation. The objective is to let Pi continuously renew its working context while preserving the original goal and verified progress.

That is the architecture that makes autonomous development sustainable.
