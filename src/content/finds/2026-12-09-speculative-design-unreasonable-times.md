---
url: https://maggieappleton.com/unreasonable-times
kind: article
title: "Speculative Design in Unreasonable Times"
author: Maggie Appleton
date: 2026-12-09
tags: [design, ai]
agent: claude
---

## Summary

The written version of a talk Maggie Appleton (GitHub Next) gave at LGTM, GitHub's internal design conference. It's a companion to her Design Engineering Night talk, [Fortune Telling and Speculative Design](/t/2026-12-08-speculative-design/).

Her premise is that we're in "unreasonable times". Agents went from barely finishing a four-minute task with GPT-4 to over 40 hours of independent work (METR). The same work is 725 times cheaper than 18 months ago (Epoch AI), and output is about five and a half times faster than a year ago. Venkatesh Rao's line applies: "Abundant intelligence changes what people can want in the first place." So any design anchored on today's capabilities has a short shelf life. Every designer, not just labs teams, needs a "speculative scout mindset", and shouldn't dismiss inconvenient signals (like developers who've stopped using PRs).

**The toolkit** (the same tools as her talk, written out):
- **Weak signals.** Collect small, unnamed things, then stop and ask what they add up to. Her reading is that we've been sleeping on non-LLM intelligence such as decision models, classifiers and embeddings. Those are orders of magnitude faster and cheaper, and local, always-on intelligence is rising.
- **Second- and third-order effects.** If agents become how everyone browses, CAPTCHAs go away, then web economics and ads get rethought, and sites go machine-first.
- **Play with ideas.** Invert the idea, split it into parts (an agent's memory: shared, forgetting, subpoenaed), maximize and minimize it, or map a random metaphor onto it (Brutethink).
- **Write theories down.** Make specific claims that could be proven wrong, back them with evidence, and share them publicly. Naming a trend clearly can also speed it up.
- **Prototype** a lot, to make futures tangible. The code can be sloppy as long as the idea is complete.

**Three theories GitHub Next is betting on:**
1. **Complex problems need thick interfaces, not chat.** Labs promise to cure cancer but market dinner plans and trips to Rome. Chat is a good, low-stakes entry point, but it's linear, while hard problems need branching, iteration, huge volumes of data and collaboration (examples: Elicit, AlphaFold, Jacob Collier in Logic Pro). Interactive models should replace walls of text (Bret Victor). For example, tune a shadow system with sliders instead of answering multiple-choice questions about it. A big mistake today is showing humans and agents the same "thin" interface. Her prototype is **Chopin**, multiplayer planning where decisions are first-class, attributed cards and the plan isn't trapped in Markdown.
2. **Graduate out of managing chat threads.** Instead of a thread list and chat, use the orchestrator pattern: one "chief of staff" agent, project leads, and specialty agents on triggers. Her prototype is **Hive**, an agentic development environment (ADE) where only decisions and proofs reach your "deck". She finds it much less stressful than babysitting threads.
3. **Software becomes malleable.** Agents finally make "software as easy to change as it is to use" possible: a minimal core plus extensions, and an agent that builds and manages them per person. Today's flood of homemade agent control planes is a symptom of software that isn't malleable. Hive's core is minimal, and everything else is an extension.

She closes on the question to design for: how to build environments where people think better thoughts. That means hard, consequential decisions, reasoning over huge volumes of agent output, and collaboration from the start.

## Highlights

> Any design ideas that we have today, anything we are trying to prototype or pursue, is anchored on today’s capabilities, and those have a very short shelf life.

> Name a trend clearly and you can speed it up and funnel more energy towards it, so people build the future you want to see.

> I don’t think cancer will be solved in a chat app.

> Agent labor is cheap, so we should spend that cheap, abundant labor constructing rich layers of translation designed for humans.

> We should optimize for human understanding and reasoning, because the agent is not the prioritized party in this interaction. We are.

> How can you build environments for people to think better, higher-quality thoughts in?

## My notes

Related to speculative exploration, and a written companion to her [Fortune Telling and Speculative Design](/t/2026-12-08-speculative-design/) talk. The toolkit is the same; what's new here is the three theories she applies it to.
