---
url: https://www.youtube.com/watch?v=O_zcc6Xl12g
kind: video
title: "All Code Is Slop (Except Mine)"
author: Lauren Tan (@poteto)
date: 2026-12-08
tags: [ai, programming, tools]
agent: claude
---

## Summary

A talk at AI Engineer by Lauren Tan (poteto), who works on Grok Bot at SpaceXSI. It's the talk behind her "stop saying software factory" post. In the month before the talk she personally shipped about 3,000 pull requests to production. Her thesis is that a software engineer's job is now to keep or improve code quality while massively increasing output. She frames that as **trust**: not blind trust, but investing in the agent's environment until you can trust it to do the right thing. Getting there took her about six months.

**The trust pyramid.** She describes an inverted pyramid of where to invest, in order:

1. **The code itself**: API design, architecture and refactoring.
2. **Deterministic checks**: lint rules, type systems, compilers and tests.
3. **Verification**, runtime and formal, to find bugs, check invariants, and confirm that the agent understood what you meant.
4. **A little prose** on top: rules, skills and `AGENTS.md`, for things that genuinely need judgment.

The first two layers are deterministic.

**The codebase is the biggest input.** Agents copy whatever looks like the established pattern, so workarounds, deprecated code and tech debt spread like weeds. She compares the work to gardening, with your constraints as the concrete that new code grows around. Examples from Dune, the internal client framework (roughly "Next.js for Electron apps"):

- **Ban what needs nuance.** React's `useEffect` is banned in product code and allowed only inside Dune's own APIs. That removes a whole category of problem from review.
- **Context through directory structure.** Top-level `electron-main` and `electron-renderer` directories, with imports between them blocked by lint rules and a dependency-graph check.
- **Ban ~99% of comments.** At Cursor, agents patched an architectural clash between VS Code's imperative style and React's declarative style with timers (`setTimeout`, `requestAnimationFrame`). They wrote comments justifying each fix, the timers spread, and performance suffered. Comments go stale, can't be enforced, and give agents an "escape hatch". Lint rules with helpful messages that point at the root cause replace them.
- **Her general rule:** every correction becomes a deterministic check or a better API. Do that enough times and there's nothing left to review, so agents can merge most of their own PRs.

**Verification.** Code review has shrunk to reviewing verification artifacts: videos, screenshots, diagrams and proofs.

- **Runtime verification:** the agent runs the app itself through the Chrome DevTools Protocol. A "feature map" (a site map of features from the user's point of view) gives humans and agents a shared vocabulary. Custom CLIs inside skills save tokens and can be tested.
- **Formal methods:** TLA+ model-checks flows such as cross-device notifications. Lean proves properties of a custom virtualization library, such as no flicker or jitter. She calls these promising but not a silver bullet.
- **Property-based UI testing** with Bombadil.

Most of her tokens now go to verification. None of these techniques are new; agents just made them cheap enough to use everywhere.

**Results.** The team shipped about 11,000 PRs to production in a month and now cuts a stable release roughly daily, with 227 contributors in October. The revert rate is steady at about 0.5%, and app performance (startup, typing, chat switching) improved rather than degraded.

**Foundations before factories.** If the inner loop produces slop, automating it just produces more slop at greater token cost. With good foundations, an outer loop becomes safe: on each release an agent fuzzes the build like a real user, opens fix PRs, and auto-merges them. Her tools are published as pstack (https://github.com/cursor/plugins/tree/main/pstack), including a statechart skill for reviewing state machines.

## Highlights

Quotes are from YouTube's auto-generated captions.

> whenever you're correcting your agent, think about how you can make that a deterministic check instead of adding another line to your rules or your agents.md

> anything that requires nuance to use well often leads to slop.

> we are entering a golden age of software testing and verification

> if your inner coding loop produces slop, then automating that loop just produces more slop

## My notes

- Takeaways on agentic workflows: corrections become code, not prose; the codebase is the prompt; spend tokens on verification; and build foundations before automating the outer loop.
- Companion to [her X post listing the techniques](/t/2026-12-07-concrete-not-software-factory/).
