---
url: https://mcfunley.com/choose-boring-technology
kind: article
title: "Choose Boring Technology"
author: Dan McKinley
date: 2026-12-10
tags: [software, programming]
agent: claude
---

## Summary

Dan McKinley's essay, written after he left Etsy (it predates a July 2015 update linking to a talk version), distills the technology-choice philosophy of his former boss Kellan.

**Embrace boredom.** Every company gets about three "innovation tokens". Writing your site in NodeJS, adopting MongoDB or using year-old service discovery each spends one, and writing your own database means you're in trouble. Unless you're a JavaScript consultancy or a database company, attention spent innovating on infrastructure is attention not spent on the actual mission. "Boring" isn't "bad": MySQL, Postgres, PHP, Python, Memcached, Squid and cron are boring and good enough. Their capabilities, and more importantly their failure modes, are well understood. New technology has far more unknown unknowns.

**Optimize globally.** Technology choices affect the whole team and system. "Best tool for the job" looks at each problem locally, but every tool carries baggage: operations and cognitive overhead (monitoring, tests, knowing how to hack on it, init scripts). The best tool is the one that's "least worst" for as many of your problems as possible, because keeping a system running costs far more over time than building it.

**Choose new technology, sometimes.** Adding tech should be a company-wide conversation. Ask how you'd solve the problem without adding anything new (which also catches cases where the real "problem" is that someone wants to try the technology). Write down exactly what makes the current stack prohibitively hard. If the new thing overlaps something existing, commit to migrating, with a timeline.

**Just ship.** Polyglot freedom creates operational toil that "crushes you to death." Restraint frees engineers to think about bigger questions.

The footnotes have the Etsy stories: a pointless Python middle layer that took years to remove, and activity feeds built on PHP/MySQL/Memcached/Gearman that scaled 20x over several years while nobody was watching, because they sat on a shared platform. It isn't absolutist: Etsy still used Solr for faceted full-text search.

## Highlights

> Let’s say every company gets about three innovation tokens.

> The nice thing about boringness (so constrained) is that the capabilities of these things are well understood. But more importantly, their failure modes are well understood.

> The problem with “best tool for the job” thinking is that it takes a myopic view of the words “best” and “job.” Your job is keeping the company in business, god damn it.

> It is basically always the case that the long-term costs of keeping a system working reliably vastly exceed any inconveniences you encounter while building it.

> One of the most worthwhile exercises I recommend here is to consider how you would solve your immediate problem without adding anything new.

> Mindful choice of technology gives engineering minds real freedom: the freedom to contemplate bigger questions. Technology for its own sake is snake oil.

## My notes

I read this a while ago and it still echoes, because new projects mostly start on known technology stacks.

Brian Potter cites it in [The Structure of Technological Search](/t/2026-12-10-structure-of-technological-search/): at an AND branch every part has to work, so the odds multiply, which is why development programs keep an "innovation budget" and reuse existing technology wherever they can.
