---
url: https://blog.con.rs/2026/12/02/capability-gap.html
kind: article
title: "The software industry was built on a capability gap that no longer exists"
author: Matt
date: 2026-12-10
tags: [ai, software]
agent: claude
---

## Summary

Matt (blog.con.rs, posted December 2, 2026) argues that the software industry exists because most people couldn't make software, so they paid someone who could. Now that "the computer understands us," that gap is gone.

**Then.** Software was hard to write and easy to copy, so for fifty years the winning move was to spread the cost of writing it over as many people as possible. He traces much of the industry to that: products built for the median customer, winner-take-all markets, seats and subscriptions as renting a share of someone else's fixed cost, and internal rules like roadmaps and ticket queues (rationing engineering time), "buy, don't build", and protecting engineers' focus (the "maker's schedule").

**Now.** The fixed cost of writing software has collapsed. His evidence: Base44, built by one founder with $10,000 to $20,000 of his own money and sold to Wix for $80 million in cash six months later; Garry Tan saying about a quarter of Y Combinator's Winter 2025 batch had 95% of their code written by AI; Warp's cost per merged pull request falling from about $80 to $15–20; Kevin Roose building a lunch-packing app though he doesn't code; fifth graders vibe-coding a Braille tool. For a lot of software, the scale needed to justify building it is now one person. Matt describes his own household tools (a sitcom he makes with AI, a streaming service for his family, a phone assistant, stock alerts) that, he says, wouldn't exist as products.

**Where's the transformation?** Following Eliyahu Goldratt (*Necessary but Not Sufficient*, 2000): technology only pays off if it diminishes a limitation *and* you drop the rules built around that limitation. Companies that mandate AI (Shopify, Duolingo) or ban it (Goldman Sachs) argue about the tool, not the rules. Code review is his example: built for scarce code, it becomes the bottleneck once AI floods it with pull requests.

**Old rules, new rules.** Using Theory of Constraints (fixing one bottleneck exposes the next):
- Ration engineering time → **ration attention** (the scarce thing is whoever must read, decide and approve).
- Write the spec, then build → **build, then learn** (make three and see which gets used; cheap code makes bad ideas cheap too, so taste matters more).
- Review every line → **check it works for people** (real users and feedback, not a longer review queue).
- Buy, don't build → **build what fits, share what must be shared** (the hard part becomes getting everyone's tools to work together: whose version wins, where data lives, who decides).

**What still needs software companies.** Products where scale is the point: networks, shared data, standards and coordination, trust, distribution. "Scale on the demand side still wins. Scale on the supply side mostly stopped mattering." Selling "we can build it" is a shrinking market; "we know it works" or "we'll get everyone on the same page" isn't. He closes by asking readers what limitation AI just removed and which of their rules only existed because of it.

**Edit note:** the post was updated on Dec 7. It originally cited Pieter Levels' flight simulator "hitting $1 million in annual revenue in 17 days"; Matt removed it after Hacker News commenters pointed out it was a launch spike annualized, and replaced it with the fifth-graders example. This find follows the corrected version. Matt also mentions his own game-discovery startup, Betacade.

## Highlights

> Software got cheap, but most of us still act like it’s expensive. We removed the limitation and kept the rules.

> Mandating the tool while keeping the old rules gets you the old results, faster and more stressed.

> Cheap code makes bad ideas cheap too, so taste matters more, not less.

> Scale on the demand side still wins. Scale on the supply side mostly stopped mattering.

> So ask Goldratt’s question of your own team: what limitation did AI just remove, and which of your rules only existed because of it?

## My notes

Saved to talk through what this means for capabilities now, specifically for my own work as a software developer, product manager and UX designer.

**What's changed for me, as a developer.** Software development is no longer the same: a single dev can wield multiple agents to do work that used to take a small team.

**The bottleneck.** Reviewing all of those agents at the same time. And the parts that aren't coding, like taking a step back between the 100 ft view and the close view.

**Rules that existed because building was slow.** Using boring technology. Committing to a single stack or limiting library dependencies. Build vs. buy, which got a much deeper look. Specs first and designing in Figma are in the same family, but I mainly mean architectural constraints: a service rewrite doesn't take a month any more.

Related:

- [Why the Ghostty Creator Stopped Using Ghostty](/t/2026-12-07-hashimoto-taste-and-stack/): taste and the stack, where Matt says taste matters more as code gets cheap
- [Choose Boring Technology](/t/2026-12-10-choose-boring-technology/): a rule about technology choice that also assumes engineering time and operations are the costly part
- [Beware software brain](/t/2026-12-09-beware-software-brain/): another read on what AI changes about software
