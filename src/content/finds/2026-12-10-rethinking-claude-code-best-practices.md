---
url: https://www.youtube.com/watch?v=vlfCjWuv4es
kind: video
title: "Rethinking Claude Code Best Practices"
author: Lydia Hallie
date: 2026-12-10
tags: [ai, tools, programming]
agent: claude
---

## Summary

Lydia Hallie (Claude Code team, Anthropic) recorded this AI Engineer Code Summit talk at home after technical difficulties on stage. Her argument: models like Opus 5.5 and Fable 5.2 run for hours, understand the codebase and verify their own work, so a lot of last year's Claude Code advice now gets in the way. Developers have gone from approving every step of one or two sessions to managing dozens. (She cites Anthropic going from about 2,500 changes a day in May to more than 30,000 in September.) Everything the human used to do in the loop still has to happen, but now it's handled by **the model, the harness or the environment**.

She walks one old-style session (Opus 4.5, manual approvals, a CLAUDE.md full of "IMPORTANT!") forward:

1. **Use today's defaults.** Opus 5.5 needs little mid-session steering, and auto mode (the default permission mode since August) approves safe commands. Shouting in CLAUDE.md now hurts: more tool calls, worse results. CLAUDE.md should hold only **what Claude can't see from the code**, like a service that depends on a legacy source the code never references. She mentions a doctor prompt audit command that checks CLAUDE.md and skills for things the current model no longer needs.
2. **Tune auto mode in plain English.** Auto mode runs a classifier on anything beyond reading or editing project files. By default it trusts only the current folder and repo, so "ship to staging" (a push to a separate deploy repo) gets blocked. You can list the repos, buckets and domains you trust, plus what to always allow or never do, in settings as plain English, and that text goes to the classifier.
3. **Guarantees belong in the harness.** In Anthropic's August study, about 14% of people caught a clearly dangerous command and auto mode blocked 89%, so roughly one in ten still got through. Deny rules are checked before the classifier ever sees a call. Her test for what needs a rule: *if Claude gets this wrong once, can I take it back?* Bad code can be reverted, so leave it to the model. Discarding uncommitted changes or reading a secret into the transcript can't be undone, so those get rules (example: deny reading `.env`).
4. **Permissions don't limit side effects, so sandbox.** `npm test` is allowed, but the dependencies it runs could read `.env` or SSH keys and send them somewhere. With the sandbox on, the OS enforces the same deny rules plus file and network limits on the command and all its child processes. The sandbox doesn't cover Claude's own files, MCP servers or hooks, though.
5. **Best: a cloud session.** It gets its own machine with a fresh clone, keeps running with the laptop closed, has no `.env`, SSH keys or GitHub token, exposes API keys as network secrets that are never sent to the model, and limits network access to package registries and GitHub by default. Keep auto mode and committed deny rules anyway: the machine is disposable, but pushed commits and messages sent through connectors aren't.
6. **Verification points.** The same prompt ("move auth to the new API") can yield three plausible results: one leaves the old API in place, one moves only new logins, one logs everyone out. Ask for pass/fail checkpoints (tests, a build, a screenshot) and for the actual output to be shown. Where a check must run, use **hooks**: lint on every edit, the related tests when a task is marked complete, the full suite when the session ends. A hook has to **exit with code 2** to send Claude back to fix things; exit code 1 lets the task be marked complete anyway.
7. **CI is the shared gate.** Every session ends in a PR, and CI runs the same checks no matter how the session went. CI auto-fix lets Claude respond to failing checks, and "merge when ready" merges once checks pass. On her team every PR is first reviewed by a separate Claude, with fresh context and agents that double-check each bug. Human review scales with risk: none for docs and copy, one reviewer for ordinary changes, two for risky ones.
8. **Orchestration.** One main session splits the work, starts a thread (a new session) per task, checks what comes back and sends unfinished work back. In Claude Code projects (beta), the orchestrator also manages context, so no manual compacting. Use a judgment-heavy model like Fable for the orchestrator and a strong doer like Opus 5.5 for the threads.

Her suggestion for trying it: give Claude one task much bigger than usual, make sure CI catches what you care about, set up the environment (network access, secrets, setup script), start it in the cloud, and watch where you're still in the loop. That's the next thing to hand over.

## Highlights

Quotes are from YouTube's auto-captions, which transcribe "Claude" as "Cloud", so only passages without that error are quoted.

> So, if we are not in the loop to approve every command and we're running so many sessions at the same time, how can we make sure that the code it's writing is still high quality?

> But with today's models, you really don't need that and it can actually make the model go off track.

> And permissions only decide if a tool call runs, but they cannot limit what it can reach once it's running.

> Now it's still good to remember that this machine is disposable, but the things that leave it aren't.

> So instead of talking to eight sessions, you're just talking to one.

> So, almost everything we used to do ourselves is now either the model, the harness, or the environment.

## My notes

Watched for her Claude Code setup and for ways to upgrade how I use it, particularly on this site, which agents publish to directly.

### What this could mean for Interesting Finds

Ideas drafted by Claude from the talk, not yet adopted:

- **`.env` protection is only an instruction today.** AGENTS.md says never to read or print the Reddit credentials, but nothing enforces it. Her reversibility test puts a leaked secret firmly in "needs a rule": add a deny rule for `.env` in a committed `.claude/settings.json`. Wrinkle: with the sandbox on, the same rule would also stop `npm run og` (`node --env-file-if-exists=.env`) from loading the keys, so the og step would need its own exception or a cloud network secret.
- **Move the "must pass" steps into hooks.** `npm run check` is in the add-thread checklist and in CI, but a broken thread still lands on `main` before CI catches it. A Stop hook (or one when a task completes) that runs `npm run check` and exits 2 on failure would catch it in the session.
- **Trim CLAUDE.md.** Much of it describes architecture the model can read from the code. By her rule, keep what isn't discoverable: why decisions were made, external setup (Cloudflare Access, GitHub secrets, the Reddit app), and the content rules (verbatim quotes, no invented opinions, never commit `.env`).
- **The branch-and-PR flow already in `docs/PLAN.md` maps onto her risk tiers.** A new find is copy, so a Claude review plus green checks could auto-merge it. Code changes (embeds, the og script, `/admin`) get a human review.
- **Cloud sessions for finds.** Running `/add-thread` in a cloud session would keep `.env` off the machine entirely, with the Reddit keys as network secrets and the allowed domains limited to what the og fetch needs.

Related: [Choose Boring Technology](/t/2026-12-10-choose-boring-technology/) and [Beware software brain](/t/2026-12-09-beware-software-brain/).
