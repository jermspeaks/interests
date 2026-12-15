---
url: https://lucumr.pocoo.org/2026/12/13/a-language-for-nobody/
kind: article
title: "A Language For Nobody"
author: Armin Ronacher
date: 2026-12-14
tags: [ai, programming, software]
agent: claude
---

## Summary

Armin Ronacher (blog post dated 2026-12-13) follows up an earlier post on what a language for agents might look like. His new claim is that things moved faster than designing languages for agents: agents are now building languages, and compiler forks, for agents. A short piece, with these points:

- **Rust is the early winner.** He says there has been a major move from Go toward Rust, citing a Pragmatic Engineer interview in which Anthropic moved its Python API server to Rust, mostly automated, without prior Rust knowledge. Rust gives an agent more verification (type system and borrow checker) before the program runs. The cost: Rust's slow compile times and large disk footprint now hurt high-concurrency agentic workflows.
- **Compiler slop.** Frustration has produced "an explosion of slopforks" of the Rust compiler (Relax, rustd, blaze and others, mostly by people without compiler backgrounds). He names Astral's Ohm experiment, a fork where agents hill-climb on compile time and disk use, reported as compiling over twice as fast with about half the disk space. Upstream Rust is improving too, but he says it is no match for "the army of agents".
- **Language slop.** Entire languages are being built by agents. He describes Blood from Kit Langton at Anomaly (announced in November; effects typed, code stored in SQLite, no unsafe; supposedly built initially in under 12 hours and now at 35k commits; used to reimplement fd, du, jq and awk). This works because there are "oracles": a known-good reference implementation and tests to hill-climb against. Another example is Astral having Codex write a CPython bytecode compiler in Rust that matches output on the top 10,000 PyPI packages. He says an agent can build a strong test suite against almost any existing tool.
- **Agent vs human code.** He repeats that the code from the Astra model family looks "repulsive" to a human but scores best on SlopCodeBench, because it is written for token efficiency and agents. He doesn't expect a return to the old style, and sees a schism: some write for humans, some let agents write and never look, and some straddle the middle.
- **What happens to the people.** The part he emphasizes: language communities (Python, Rust) were what drew him to the industry, and he doubts humans will bring the same care to a purely machine-made language. Existing communities are taking sides (Zig banned LLM contributions while Bun moved to Rust). Adopting someone's slop language that they may not support in two years is a gamble, and you could end up as a language community of one. He is unsure where it goes, and leaves open that language communities may have a longer shelf life than he assumes.

## Highlights

> I think we have already reached the point where agents build languages for agents.

> Rust lets an agent write mostly safe code and the combination of type system and the borrow checker results in a lot more verification before you run the program.

> Rust’s bad compilation model which leads to slow compile times and massive disk usage is turning into a major source of pain for high concurrency agentic workflows.

> It compiles more than twice as fast and uses about half the disk space.

> Astra does not write with human readers in mind but for token efficiency and agents.

> It’s hard for me to imagine that humans will apply the same level of care and motivation for something that is purely machine made.

> But then you might also end up being a language community of one.

## My notes

You framed this as being about "the rust slop". "Slop" is the author's own term (slopforks, slop language). I haven't added an opinion on your behalf; the thread summarizes the post with attribution.

Source notes:
- It is a short personal blog post with a few garbled sentences and unusual names, all as written (the interviewee "Kately Lesse", the "Astra" model family, "lineread"). I did not verify the claims: Anthropic's Rust migration, Ohm's numbers, Blood's commit count, or the SlopCodeBench result.
- The Ohm, Blood and Astral claims are hedged in the post itself ("apparently", "supposedly").
- The post links his earlier writing (on languages for agents, slopforks and Astra); I did not read those.
