---
url: https://www.youtube.com/watch?v=V7AfAcQwLW0
kind: video
title: "Are we really going to use the same Desktop UX forever?"
author: Scott Jenson
date: 2026-12-07
tags: [ux, design, software]
agent: claude
---

## Summary

A talk by Scott Jenson at KDE's 2026 conference (#kde2026). He worked on the Finder team at Apple and on Chrome and Android at Google, and now does UX for Mastodon and Home Assistant. It follows up a talk of his at an Ubuntu conference that unexpectedly went viral.

His argument is that the desktop has barely changed in about 20 years. Linux desktops have long let Apple and Microsoft do the research, testing and mistakes, then followed. Those companies have stopped experimenting: Apple's changes mostly tie the Mac closer to the iPhone, and Microsoft keeps stumbling (OneDrive nags, Recall, ads). So open source has to lead. He answers three pushbacks: "mobile won" (it won consumers, not productivity), "it's a standard" (so were CD-ROMs and BlackBerry), and "don't touch my stuff" (change should be gentle and optional).

He splits UX into style, structure and strategy, plus a layer underneath he calls "stuff": inherited assumptions nobody questions. Overlapping windows made sense on the original 342-pixel-tall Mac, not on today's giant monitors. Mobile text editing is a bad copy of the desktop, because a single tap has to do everything.

On AI, he sees two camps: tools that bolt AI onto the existing UI (cursor pointing) and tools that script the OS underneath it, with almost nothing in the middle. Claude Code got interesting because it pulled context from the file system instead of waiting to be handed it. His reframe is to treat the desktop as **working memory**. Direct manipulation is fast but stateless: overwrite the clipboard and it's gone, come back next week and nothing remembers what you were doing. He points back to Lifestreams, WinFS and KDE's Nepomuk as good ideas that the hardware of their time let down.

He demos three prototypes:

- **Spatial**: a window manager for very wide monitors. The center is for focus and the edges are a messy stash; windows dragged there shrink but stay usable, and a music player collapses into a play/pause widget. Shaking a window sends the others to the side.
- **Associative**: a per-document shelf of clips, files and web snippets that survives closing the document. A local model can then organize it, for example mapping a set of hotels.
- **Episodic**: privacy-preserving "attention" telemetry (time on page, scrolling, whether a copy happened, not what was copied). It condenses 50 e-bike browsing pages into 7 meaningful nodes, then tells the story of where each clip came from.

He wants distros to fund this the way Ink & Switch works: small teams, quick prototypes, published in the open. In the Q&A he concedes that a memory layer is "the world's greatest honeypot", and argues that collecting low-value signals and protecting them properly (unlike Recall) makes it solvable.

## Highlights

Quotes are from YouTube's auto-generated captions.

> The fastest way a UX designer can save your team time is to help you say no.

> it's not about generation, it's about context.

> Windows Recall's biggest mistake was how stupidly they protected that data.

## My notes

- The "working memory" framing is the useful bit: the clipboard, files and windows as one system that remembers, rather than three silos each with its own replacement app.
- Related: [Upwelling](https://www.inkandswitch.com/upwelling/), the Ink & Switch project he cites as a research model.
