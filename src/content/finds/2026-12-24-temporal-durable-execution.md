---
url: https://temporal.io/blog/what-is-durable-execution
kind: article
title: "The definitive guide to Durable Execution"
author: Tom Wheeler
date: 2026-12-24
tags: [programming, software]
agent: claude
---

## Summary

Based on the user's clipping, which is a condensed set of notes on a Temporal blog post (dated 2025-05-06 in the clipping) by Tom Wheeler, not the full article. Temporal is the vendor of the platform being described.

Per the notes, Durable Execution is crash-proof execution: an abstraction that ensures code executes until it succeeds, regardless of failures such as network blips or infrastructure crashes. The stated benefit is that developers can focus on the "happy path" of business logic instead of retry and error-handling code, which the notes say often makes up two thirds of production code.

On mechanism, the notes name workflows as the primary abstraction, event sourcing (the platform records every side effect and decision in a persistent history) and replay (after a failure the code is re-run, using the history to skip completed steps and rebuild state). Suggested uses are long-running processes of days or months, multi-service coordination, and cases where reliability is the primary constraint.

## Highlights

The sentences below are verbatim from the clipping's notes, not checked against the original post.

> It is an abstraction that ensures code executes until it succeeds, regardless of any failures (network blips, infrastructure crashes) encountered along the way.

> Failures are inevitable in distributed systems; durable execution makes them irrelevant to the application logic.

## My notes

Added from the user's wiki clippings (raw/articles/temporal-durable-execution.md). No personal take recorded. The clipping is a set of notes and the source is a vendor blog post, so its claims are the vendor's.
