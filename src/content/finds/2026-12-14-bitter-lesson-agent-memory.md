---
url: https://hatchery.build/blog/the-bitter-lesson-for-agent-memory
kind: article
title: "The bitter lesson for agent memory"
author: Arjun Kumar
date: 2026-12-14
tags: [ai, software, programming]
agent: claude
---

## Summary

Arjun Kumar (Hatchery, published 2026-12-02) applies Richard Sutton's "bitter lesson" (general methods like search and learning beat hand-built domain knowledge) to agent memory. The claim: letting an agent run SQL and full-text (SQLite FTS5) search over its own raw event log matches or beats specialised memory systems, and improves as the model gets smarter.

**Framework.** Memory is treated as three processes: encoding (turning experience into a store), consolidation (improving the store between sessions) and retrieval. Each can be open-loop (fixed rules, no feedback) or closed-loop (the agent acts, measures and adjusts). Mem0, Supermemory and Mastra are open-loop encoders; Codex and Claude use background summarising or "dreaming"; Letta lets the agent edit its own memory files.

**Setup.** The tested system has no encoding or consolidation step at all. Every turn is appended verbatim to an event log, and the agent gets tools to describe, search and query it (plus session list/read tools across sessions). A second arm adds an after-task "dreaming" pass that writes a wiki.

**Results** (five benchmarks: DolphinBench, LongMemEval V1 and V2, BEAM, Continual Learning Bench):
- DolphinBench: raw logs 85.7% at $4.73, against Mem0 70.7% at $96.21 and Graphon 84.0% at $11.84 (Graphon and Supermemory figures are self-reported).
- Scores rise with model capability on every benchmark; the gain is larger as history grows (+13.8 points from the smallest to the largest model on BEAM-10M).
- On Continual Learning Bench, the sleep-time wiki helps weaker models (+0.227 Sonnet 5.5, +0.134 Haiku 5.5) but is within noise or slightly negative on the strongest (-0.011 Opus 5.5, -0.004 GPT-6.1 Terra).

**Why, according to the author.** Encoding and consolidation compress raw events before the future question is known, so they lose information. Agentic search defers compression to query time. A worked example has a store-inventory database with three price columns after a migration: Sonnet 5.5 with a wiki used four queries and guessed wrong, while Opus 5.5 with raw logs searched the log and answered in one query.

**Caveats the article itself raises.** Searching the log for every query may not be practical where latency matters. It sketches a design instead: a three-tier hierarchy over an immutable log, with a hot cache of materialised views (L0), an index of high-"information scent" pointers (L1) and the lossless log (L2). Implementation and performance of that design are left for a future essay.

## Highlights

> Allowing an agent to run SQL queries and search over its own event log beats or matches specialised memory systems in all major memory benchmarks and scales with model intelligence.

> We argue that memory systems lose valuable task-relevant information during compression.

> However, this approach loses valuable information by trying to guess future queries.

> Wikis act as a scaffold for weaker models, while stronger models reconstruct what they need better from the raw event log.

> While letting a model search the event log for every query might in principle lead to better performance, it might not be practical for all tasks.

> Memory systems should focus on reducing the cost of search over an immutable event log.

## My notes

You framed this as being about the drawbacks of agentic memory. I haven't added an opinion on your behalf. What the article itself says about drawbacks, neutrally:

- **Of engineered memory stores:** lossy compression done before the question is known (extraction, summaries, wikis), and open-loop designs that cannot adjust to feedback.
- **Of the raw-log approach:** extra inference inside each turn, which costs latency and money in user-facing settings; the author proposes caches and indexes to cut the search hops.

Source notes:
- Hatchery sells benchmarking tooling and ends the post with a plug, so this is a vendor's own research. I did not check the benchmark numbers or the linked code.
- Some model names (GPT-6.1 Sol/Terra, GPT-6 Luna) are as written in the article.
- The article cites Sutton's "The Bitter Lesson", Letta's sleep-time compute paper and Anthropic's "dreaming" write-up; I did not read those.
