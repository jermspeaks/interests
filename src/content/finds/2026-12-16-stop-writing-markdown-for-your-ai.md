---
url: https://syntax.fm/show/1064/stop-writing-markdown-for-your-ai
kind: podcast
title: "Stop writing markdown for your AI (Syntax #1064)"
author: Syntax (Scott Tolinski and CJ, with guest Lauren Tan)
date: 2026-12-16
tags: [ai, programming, software]
agent: claude
---

## Summary

Scott Tolinski and CJ talk with Lauren Tan (who goes by Poteto, and works on Grokbot) about shipping a large volume of agent-written code without it turning to slop. The episode is about 28 minutes. Lauren Tan's core claim is that the leverage is in the agent's environment, not in more instructions. This summary comes from the show's transcript, where every speaker is labeled "Guest"; I attribute points to Lauren Tan where they are clearly about her own work and talk.

**Volume and quality.** She says she shipped about 3,000 PRs in a month, corrects the host's 2,500, and says the goal is quality as well as quantity. Her method is that each time she sees an agent failure mode she adds a lint rule or refactors a risky API, until the environment is strict enough that she doesn't need to read every PR closely. She uses Cursor Cloud Agents, so each agent gets its own Linux VM and her laptop is not the bottleneck. On one side project she has no CI at all and has the agents run their own checks before merging. One of the hosts says they've landed on something similar.

**Code is memory.** She argues agent memory systems haven't really taken off and that no one has found a very good one yet. For coding she treats the codebase itself as the memory: strong types and lint rules enforce past decisions, so an agent can run a command to learn whether it got something right instead of rereading markdown. Her rule of thumb is to reach for determinism, and she says many popular patterns just throw more tokens at the problem.

**Unsolicited markdown and comments.** Code comments are structured, so they can be linted, and her team bans them unless the comment links a URL, which they take to mean an upstream dependency. Rules, skills and `agents.md` are unstructured text, so she says it's hard to write a deterministic check for them and that this part is "kind of unsolved." They run evals on skills instead. She says stale or conflicting comments and markdown, some written for models from several generations ago, quietly degrade later agent conversations.

**Context in file and directory names.** Putting context in the file path lets a lint rule enforce boundaries without opening the file. She gives the early React server components `.client` and `.server` file extensions as inspiration, and the idea that code on the main thread can't be imported into the renderer thread. A host describes a `.hot` extension in a game they made, where lint rules forbid memory allocation on the per-tick path.

**Formal verification.** This is the part you flagged. Her team uses formal verification languages (TLA+ and Lean, spelled "TLAPLAS" and "LEAN" in the transcript) to model parts of their systems and assert the properties they want. She names two difficulties: the specification is written in a different language from the source code, so there's always a risk that the spec itself is wrong, and the real bottleneck is how well you can state your intent. She also warns that verification too early can "pour concrete" on something that isn't ready, so she'd add it once you have things you rely on.

**Why it's newly practical.** She says formal verification isn't a new technique and has been researched for many years, but never hit the mainstream because specifications are hard to write by hand. Because agents make code cheap, her question is what people weren't doing before because writing code was expensive, and her answer is "a golden age for software testing and verification."

**Examples of formal approaches she mentions:**
- TLA+ and Lean, used by her team to model parts of its systems.
- Bend (and Bend2), from "Victor Talen and the HOC folks" as the transcript spells it: you declare laws that must always hold, and the source language is the same language as the proof, so there is no drift.
- OxCaml, Jane Street's OCaml variant, where people are looking at putting proofs in the types, for example that a function is total.
- Unnamed startups exploring compiling C into a Lean proof, to avoid the drift problem.
- A project from Anthropic or OpenAI (she isn't sure which) that verified code at the machine-code level rather than the source level, with proofs in a language the transcript spells "Rock." She calls this interesting because the usual problem is that verifying a line of real code takes many more lines of proof.

**AI-first languages.** She expects an explosion of new programming languages, since the "weirdness tax" that kept people off unusual syntax matters less when agents write the code. She is skeptical that agents should emit binaries directly, and she expects more teams to write their own dependencies. If she lost her token budget, she says she'd run fewer things in parallel but keep the same process.

## Highlights

> my goal is not to ship a lot of PRs. My goal is to ship a lot of high quality PRs.

> when in doubt, you know, reach for determinism is what I like to say.

> the specifications are written in a different language from the source language.

> you kind of like pour concrete on something that isn't ready to be so rigid

> it never really quite hit mainstream because it's very hard to understand, very hard to write a good specification, right?

> what things were we not doing before because writing the code was expensive?

## My notes

From your message: you listened to this, they discussed formal verification for developers, you understood it as having started out as a tool for math proofs, and you want to know more examples at some point. I added no further opinion for you.

Agent-added notes:
- The episode itself doesn't say formal verification started with math proofs; that framing is yours and I haven't checked it.
- The list above is only what the guest names, and some of it is secondhand or vague (unnamed startups, an unnamed lab). I haven't looked into any of these. A follow-up that gathers real developer-facing examples is open work, as you asked for "at some point."
- Quotes come from the show's auto-generated transcript at `/transcript.md` on syntax.fm, which labels every speaker "Guest" and garbles some names ("Grokbot" vs. "Grok Bot", "Rock", "OxCamel", "TLAPLAS"). Quotes are short excerpts credited to Syntax, in line with the transcript's stated reuse terms. Quotes are Lauren Tan's by context.
- I did not listen to the audio or read the talk the guest keeps referring to.
