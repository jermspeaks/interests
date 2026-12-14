---
url: https://www.inkandswitch.com/essay/malleable-software/
kind: article
title: "Malleable software: Restoring user agency in a world of locked-down apps"
author: Geoffrey Litt, Josh Horowitz, Peter van Hardenberg and Todd Matthews (Ink & Switch)
date: 2026-12-13
tags: [software, tools, design]
agent: claude
---

## Summary

A long essay from the Ink & Switch research lab (published 2025-06-05) arguing that the original promise of personal computing was a new kind of clay, and that we instead got sealed, unchangeable "appliances". The user asked for two things from it: what malleable software is, and what the process of creating it looks like. The essay answers both.

### What malleable software is

**The problem.** In the physical world we adapt our environments constantly (Stewart Brand: "Age plus adaptivity is what makes a building come to be loved"). Software is organized as monolithic apps built by centralized teams, so niche needs go unserved, and users are treated as passive recipients. Examples: an engineering team that dropped part of its process when it moved from index cards on a wall to a web issue tracker, and Atul Gawande's account of doctors forced to fill in pointless fields in electronic records, with a neurosurgeon and an IT analyst as the exception who built a better interface for their department.

**The definition.** "A software ecosystem where anyone can adapt their tools to their needs with minimal friction". The essay unpacks each term: *ecosystem* (technical and cultural, not a narrow technical problem), *anyone* (broad accessibility, plus cooperation with a local community), *adapting tools* (from small tweaks to deep renovations, and not starting over) and *minimal friction* (editing should be fast and feel light, ideally in the moment). The term is not new: it may trace to Alan Kay calling software "clay" in 1984, and it appears in Tchernavskij's thesis and in Webstrates.

**Why existing approaches fall short.**
- *Settings* only offer what developers thought to expose.
- *Plugins* only allow authorized extension points, most apps have none, and there is a chasm between installing a plugin and writing one.
- *Modding* (browser extensions, game mods) is permissionless but needs reverse-engineering, breaks as apps evolve and has the same install-versus-create chasm.
- *Open source* gives access to code, but even a tiny change takes dev setup and expertise.
- *AI-assisted coding* lowers the barrier to writing programs, but doesn't by itself let users tweak existing tools, compose generated tools or make small precise edits without AI. "Bringing AI coding tools into today's software ecosystem is like bringing a talented sous chef to a food court"; to use AI fully we need "something more like a kitchen".

### The process: three design patterns

1. **A gentle slope from user to creator.** Based on MacLean et al.'s 1990 "User-Tailorable Systems" paper: each increase in tailoring power should only need a small increase in skill, with no cliffs. Examples: spreadsheets (view, change an input, reformat, tweak formulas), the Buttons system, and HyperCard's five levels from read-only to full HyperTalk scripting, which act as guardrails. For browser customization, lightweight steps (Stylish, Arc Boosts, macro recorders, Tampermonkey user scripts) smooth the cliff before a full extension. You can flatten a slope from the right (make programming easier) or from the left (start with direct manipulation and add optional programmability). Not everyone has to reach the top, and people can enlist others.
2. **Tools, not apps.** Many apps are "avocado slicers", single-purpose gadgets; a knife is a general tool. Getting there takes shared data (like the desktop filesystem, Airtable-style multiple views, Smalltalk images, Webstrates) and a shared workspace for composing UIs (OpenDoc and OLE compound documents, Tchernavskij's "entanglers", Varv, and Dynamicland's physical composition). Substrates combine content, computation and interaction.
3. **Communal creation.** Software is used by groups, so malleability has to be social. "Local developers" (Nardi and Miller) help colleagues up the slope, Clay Shirky's "situated software" and Robin Sloan's "home-cooked meal" are examples, and Mastodon instances that edit their own code show the free-software lesson that there needn't be one central version.

### Ink & Switch's own process (the "how" in practice)

They built a series of prototypes, from the infrastructure up, mostly on local-first foundations (Automerge):
- **PushPin**: a collaborative media canvas where tools are React components backed by synced JSON documents. Hard parts: choosing which UI to show, and balancing isolation versus coordination between embedded components.
- **Cambria**: decouples write and read schemas, with live translations between data shapes via lenses, so tools can interoperate without a central schema.
- **Farm**: code is data, stored and synced in documents. Hard parts: editing a tool without breaking it for others.
- **Patchwork**: adds "universal version control" (history, branching) for any document, including code. They are *bootstrapping*: the lab's own writing and planning, including this essay, happens in Patchwork. Example: they felt the essay was too long, so one author built a Section Word Counter tool with AI help in a few minutes mid-writing-session. It could be shared with a link, and some tools (a Request Tracker) went unused and were easily uninstalled. Their lesson: "AI is a useful complement to a malleable environment."
- **Dynamic documents**: Potluck (enriching plain text with behavior, such as scaling a recipe) and Embark (structured travel-planning outlines with embedded maps and calendars), where the lesson was that embedded views with rich shared context enable powerful interactions, and that the tension between formal and informal representations is hard.

**Open challenges they name.** Branching and forking for code and the social negotiation around it; communicating a tool's quality when sharing; a richer embedding model; privacy and security with untrusted modifications; business models for composable tools; and culture, meaning how to build a movement where people want to modify their environments. They ask researchers, platform developers and product makers each to tip the balance toward users as capable participants.

## Highlights

> We call this idea malleable software—a software ecosystem where anyone can adapt their tools to their needs with minimal friction.

> each incremental increase in tailoring power should only require a small incremental investment of learning and skill.

> Many applications are avocado slicers.

> Bringing AI coding tools into today’s software ecosystem is like bringing a talented sous chef to a food court.

> opportunities for improving your software can emerge naturally within a malleable system.

> Everyone deserves the right to evolve their digital environments.

## My notes

The user's framing was to capture what malleable software is and the process of creating it; they gave no further opinion. This find follows that split, and the thread does too.

Connections to existing finds (agent's links, not the user's): [Words can't model a system](/t/2026-12-13-bret-victor-research-agenda/) (Dynamic Reading, Dynamicland, which this essay also cites), [How do we build specific interfaces?](/t/2026-12-13-how-do-we-build-specific-interfaces/) (interfaces specific to a problem) and [Becoming unLLMable](/t/2026-12-13-becoming-unllmable/).
