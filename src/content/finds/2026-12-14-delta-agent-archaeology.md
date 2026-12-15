---
url: https://www.youtube.com/watch?v=Enn9dVrRXAo
kind: video
title: "Stop Doing Agent Archaeology on Your Team's Code"
author: Richard Feldman (Delta), AI Engineer
date: 2026-12-14
tags: [ai, tools, work]
agent: claude
---

## Summary

A talk by Richard Feldman, from the AI Engineer conference (uploaded 2026-11-09, about 19 minutes), by the maker of Delta, a collaboration tool for working with coding agents. Delta's makers previously built the Zed IDE. This is a vendor demo of their own product. Quotes below come from YouTube's auto-captions, which are imperfect.

**The problem.** A coworker hands off agent-driven work with only a branch name and a pasted transcript. You get an issue description, code snapshots and a transcript, but not the dead ends, rationale or thought process, so you piece it together like a puzzle with missing pieces. The worst case he calls "agent archaeology": digging through old commits and transcripts to learn why something was built a certain way. His claim is that conversation and code changes are now inseparable, so they should live in one place that people and agents share.

**The Delta workflow as demoed.**
- **One thread per piece of work**, holding the agent conversation, the code changes and teammates. Threads can have sub-threads, including sub-threads within sub-threads.
- **Highlight any text in the agent's reply and comment on it**; the comment goes to the agent as a question.
- **@-mention a coworker into the thread.** They get a notification, reply in the thread, and the exchange becomes part of what the agent (and later agents) can read, including whether a decision was a deep question or a quick "sounds good".
- **Catching up in a thread.** The joining person asks their own agent for an overview of the approach, in a sub-thread, so the main thread isn't interrupted.
- **Line-by-line code review inside the thread**; a comment on a line goes straight to the agent. There are also formal review requests with approve/reject, and teammates can edit code directly.
- **Live terminal sync.** A teammate's terminal output shows in real time on your machine. It is read-only (he says typing into it would be a security risk). Typing `!` opens your own terminal, which they can see.
- **Instant local checkouts.** Joining a thread gives you a local mirror of their repo using "Delta work trees" (not Git worktrees); each person can use their own agent.
- **Landing work.** In Q&A he says his team no longer uses pull requests: they ask the agent to run CI and then land the change, with a flow for official sign-off (for example SOC 2).
- **Model and harness agnostic.** A Claude Code plug-in is "in the works", the ChatGPT subscription works, and Claude Code subscription support via ACP is planned.

**Q&A facts.** His team holds stand-ups in one Delta thread with about 30 to 40 people; no real stress test yet. The demo ran on Delta's cloud with an option for cloud runners; a first on-premises pilot is underway. It is in private beta, free for now, pricing not set. There is no official bot API yet (an SRE-bot @-mention is "a possibility").

## Highlights

> But now the conversation and the code changes are pretty inextricably linked.

> we don't want you to have to experience any friction to collaborate with people.

> I'm new to this thread. Can you give me an overview of the approach here?

> we actually have stopped using pull requests. We just use Delta for everything now.

> I can't type in it cuz that's a security risk.

> It means you're actually working with the full puzzle.

## My notes

You added this because you want to get better at using Delta and haven't found the workflow yet. That is the only part in your voice; I haven't added an opinion on your behalf.

For orientation (agent-added): the workflow above is the one the talk shows, and it is oriented around teams. When he says "if you're doing a single player thing, Delta's just a very nice UI for that", the single-player parts are threads and sub-threads, commenting on highlighted text, line-by-line review, and asking the agent to run CI and land the change. I haven't used Delta or checked this against its docs (delta.dev).

Source notes: this is a product demo by Delta's maker. Features are as demoed in November 2026 and the product was in private beta. The captions contain filler words and a few garbles, so I quoted only clean passages, trimming a leading "uh".
