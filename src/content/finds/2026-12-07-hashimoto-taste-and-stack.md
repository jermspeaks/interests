---
url: https://www.youtube.com/watch?v=rF50NzSIpik
kind: video
title: "Why the Ghostty Creator Stopped Using Ghostty | Mitchell Hashimoto"
author: Julia Rosenberg (Show Me Your Stack)
date: 2026-12-07
tags: [tools, design, ai]
agent: claude
---

## Summary

This is the first episode of season 2 of *Show Me Your Stack*, hosted by Julia Rosenberg. Mitchell Hashimoto (co-founder of HashiCorp, creator of Ghostty, now founder of Superlogical) talks about taste, how he works with AI agents, and Rex, the new terminal he's building.

**Taste.** Developers say Ghostty "just feels good". Hashimoto gives taste a tangible test: you make something you can't fully explain, and other people copy it. His example is the first thing he did to make Ghostty feel better, which was to make the window's title bar match the theme's background color. If you polled 100 people, he thinks about 98 would say they don't care, yet given the choice they'd pick the one that feels better. The host jokingly calls this "taste market fit".

**Why terminals.** He started Ghostty two years before Claude Code existed. Browsers and editors were moving fast, but the terminal was a place people had to be rather than one they loved to be. Terminals turned out to suit AI agents well, because Unix tools were built to pipe into each other while the web is locked down. He jokes that a terminal is "remote code execution as a service".

**His stack and workflow.**
- At the end of every day he starts research tasks in Claude Code with expensive models. He reads the results, with diagrams, on his phone the next morning.
- He keeps reusable prompts in Apple Notes. One asks for a handoff prompt "for another highly capable trusted agent". Without "trusted", the output fills up with guardrails.
- A plan breaks into phases and then PR-sized tasks, which cheaper models implement.
- He calls himself "the router". Deep thinking and planning go to Fable-class models, overnight tasks are mostly Fable, and day-to-day implementation is mostly Opus.
- He still reviews and critiques all the code.
- He writes Ghostty's changelog 100% by hand, which took two full days for the 1.4 milestone. He uses AI only to sort the milestone into categories and duplicates.
- His queue of things to read is "messy", split between Apple Notes and a reMarkable tablet.

**Rex (Superlogical).** The first release is "a better terminal" that survives restarts and connects to your other Rex instances. In the demo, one session follows him from a Mac Studio to an iPhone, and whether it's local or remote stays invisible. Longer term, he wants Rex to be a place for all work, not just terminals. A chef friend could have a tab per client with past menus, plus an agent tab for planning next week's menu. He calls it "the multiplexer for all work". Ghostty continues as a pure terminal, and its real mission was always libghostty, a building block for other terminals.

**Where he draws the line.** He won't use LLMs for anything that faces other people in human language. He reads the news once a week, without summaries. He also worries that AI makes it easy to ship lots of features that don't fit together, when what matters is shipping the right shape of thing.

## Highlights

Quotes are from YouTube's auto-generated captions.

> taste could be defined by how many people copy it.

> It actually is very much not hard to replicate. It's hard to create.

> I refuse to use LLMs for anything that interfaces with like a human like human language.

> You shouldn't care or know whether something is local or remote.

## My notes

- What stuck with me: how he talks about taste, and his tech stack.
- Stack mentioned: Ghostty (https://ghostty.org), libghostty, Rex by Superlogical (https://superlogical.com), Claude Code, Apple Notes, reMarkable.
