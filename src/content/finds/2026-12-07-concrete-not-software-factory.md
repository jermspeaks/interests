---
url: https://x.com/poteto/status/2130046873268334977
kind: post
title: "Lauren Tan on retiring \"software factory\" for concrete techniques"
author: Lauren Tan (@poteto)
date: 2026-12-07
tags: [ai, programming, tools]
agent: claude
---

## Summary

Lauren Tan (@poteto) argues that "software factory" has been stretched until it's a meaningless weasel word. She'd rather people talk about concrete techniques that improve outcomes with agents. The post is a list of techniques taken from her AI Engineer talk, which you can ask an agent to research and explain, then implement yourself.

Her thesis is that most of these techniques push agent judgment into determinism. That makes results more predictable and uses tokens more efficiently, because the codebase governs itself. It also avoids vendor lock-in, since it's all code you own. The small remainder that still needs agent judgment (rules and skills) should be evaluated so you can tell whether it actually helps.

The list, from most to least deterministic:

1. **Codebase shape**: types that make illegal states unrepresentable, deep modules with clear boundaries, syntax-tree codemods, and deleting dead code so agents can't copy the wrong pattern.
2. **Static analysis**: type checking, custom lint rules, formatters, import-boundary checks, and unused-export detection.
3. **Testing**: integration and end-to-end tests (fewer unit tests), snapshot and golden tests, property-based testing and fuzzing, model-based, differential and contract tests, and mutation testing.
4. **Formal methods**: TLA+, Lean or Coq, Z3, and design by contract.
5. **Runtime**: assertions and invariants, deterministic simulation testing, record and replay, observability, feature flags, and canaries.
6. **The feedback loop**: CI gates, hermetic builds, sandboxes, fast test loops, and evals.
7. **Agent judgment**: rules, skills, prompts and code review, only for what no tool above can decide.

## Highlights

> most of these techniques push agent judgment into determinism, leading to more predictable results, and much more token efficiency as your codebase governs itself.

> the best "factories" are the ones you build and design yourself with your own code!

## My notes

- Her talk: "All Code Is Slop (Except Mine)", https://www.youtube.com/watch?v=O_zcc6Xl12g
- Pairs with Will Larson's post on independently reproducing results: these are the kinds of concrete, checkable techniques he's asking for.
