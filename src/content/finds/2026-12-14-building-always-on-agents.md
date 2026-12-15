---
url: https://claude.com/resources/articles/building-always-on-agents
kind: article
title: "Building always-on agents: agentic AI architecture"
author: William Hu
date: 2026-12-14
tags: [ai, programming, tools]
agent: claude
---

## Summary

An Anthropic article (written by William Hu, dated around 2026-12-14) on how to build "always-on" agents: stateful, proactive agents that manage context across sessions and act without direct supervision. It says they are not literally always on. They are a repeating cycle of brief **runs** (receive an event, do the task, save what happened) separated by long sleeps, with each run working inside a **session** (the transcript of messages and tool calls). It credits better model judgment and cheaper intelligence, especially on long-horizon tasks, for the resurgence.

The surrounding architecture has five primitives. The article assumes a custom build (Messages API or Agent SDK) and covers Claude Managed Agents (beta) at the end.

1. **Event inbox.** A durable list, usually a database table, that every event source writes to (webhooks, scheduled tasks, background jobs, user messages) instead of calling the agent directly. A handler writes events, and one worker per inbox reads them, deduplicates by source ID, batches pending events and starts a run. Replies resume an existing session; other events start a new one. Practices: acknowledge events quickly, treat the inbox as the source of truth so a new worker can retry after a crash, allow only one active worker per inbox, and start with one inbox per user.
2. **Timers.** Kept in their own durable store, separate from the inbox. Two kinds: follow-ups (a deadline the agent sets itself) and schedules (a recurring cadence). A scheduler polls for due timers, marks follow-ups done or advances schedules to the next occurrence, then adds an event to the inbox.
3. **Memory.** A directory of files on durable storage so memories outlive the worker. Store only what the agent can't look up again (save a pointer for things that live elsewhere). Four kinds: user instructions (loaded every run), user notes, past messages (so nothing is repeated) and per-task progress files. Optional "dreaming" reviews past sessions to curate memory. Keep the initial context lean and use prompt caching; compaction or a new session loses detail, so persist what matters to memory.
4. **Permissions.** Where it says the most risk is, since a run holds the user's access and is unattended. Components: a credential proxy outside the agent's environment that injects credentials, auto-mode classifiers that block dangerous actions, and deferred tool calls, where the run ends mid-call, the request is shown to the user, and their answer returns as an inbox event that resumes the saved session.
5. **Outbox.** A table of outgoing messages plus a dispatcher, for pacing messages and recovering from errors. A run ends by sending a message, deciding nothing needs sending, or deferring a tool call. Most agents can start with a simple "send" tool. It recommends evals to tune message volume, and starting quiet.

**How it fits together.** An inbox event starts a run, the agent reads memory, works within permissions, updates memory, and pushes to the outbox. A run can set a timer, and user replies come back as inbox events, which makes the cycle continue.

**Managed Agents option.** Anthropic hosts memory stores (with read-only option, versioning, dreaming in research preview), separates harness, sandbox and session log, and handles the credential vault and permission policies. Scheduled deployments cover schedule timers, but you still build follow-up timers, the inbox and any outbox. It also advises starting as a single agent and splitting into multiple only when the task justifies the extra tokens.

## Highlights

> Always-on agents are stateful and proactive, meaning they manage context across sessions and take actions without direct supervision.

> The surrounding architecture of an always-on agent has five core primitives: an event inbox, timers, memory, permissions, and an outbox.

> The inbox should be the source of truth.

> As a rule of thumb, memory should only hold what the agent can’t look up again.

> Permissions are where always-on agents carry the most risk.

> In practice, it’s better for the agent to start quiet and then earn more of the user’s attention over time.

> Most agents should start as a single agent, and only split work across multiple agents when the task is broad enough to justify the extra tokens.

## My notes

You saved this because you want to eventually task an always-on agent against this repo and have it self-publish. That is your stated intent; I haven't added a plan or opinion on your behalf.

For orientation only (agent-added, not your view): this repo already has some of the pieces in other forms. `AGENTS.md` and the add-thread skill define a publish-without-approval workflow, and a pre-commit hook runs the check before commits and pushes. The article's primitives (inbox, timers, memory, permissions, outbox) are not implemented here.

Source notes: this is Anthropic's own article about its products (Claude Managed Agents is in beta, dreaming in research preview). The article cites cost figures for specific models that I did not verify, and I did not read the linked posts on agent memory, subagents or scheduled agents.
