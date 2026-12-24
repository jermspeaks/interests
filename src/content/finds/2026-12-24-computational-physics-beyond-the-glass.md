---
url: https://www.youtube.com/watch?v=Jv2JgzAl5yU
kind: video
title: "Computational Physics, Beyond the Glass"
author: Sam Ritchie
date: 2026-12-24
tags: [education, programming, software]
agent: claude
---

## Summary

A 39-minute talk by Sam Ritchie at Strange Loop 2023 (uploaded to the Strange Loop Conference channel). Ritchie says he has spent three years in the Lisp world building a computer algebra system, and that the reason is his kids. As a father of three he wants to pass on the "culture" of math and physics, which he says is stuck behind a symbolic filter that most people never get through.

**The inspirations and their limits.** He goes through Seymour Papert's Logo, with its floor turtle and its learning by play, and Bret Victor's Dynamicland and Grant Sanderson's 3Blue1Brown videos. His critique of the last two is that they are "stuck behind glass": he can't take them home and build his own. He also mentions the Young Lady's Illustrated Primer from *The Diamond Age* as the far dream of personalized education.

**The unlikely hero.** Two graduate physics textbooks by Gerald Sussman and Jack Wisdom express classical mechanics in Scheme code. The library behind them, scheme-utils, is a 65 to 70,000-line computer algebra system that Sussman started in the late 1980s. Ritchie ported it to Clojure so it runs in a browser, and paired it with the MathBox visualization library.

**The demo.** In a browser notebook, code on the left is interpreted by the algebra system and the results are compiled to fast JavaScript for the plots. He shows:
- live-updating 2D and 3D plots and vector fields;
- a Lorenz strange attractor whose simulation re-runs as sliders move;
- geodesics fired across a torus, a Klein bagel and a Klein bottle;
- a particle on an ellipsoid, which goes numerically unstable when he swaps cosine for hyperbolic sine;
- a pendulum with its phase portrait.

**What's next.** He plans a prequel to the Sussman and Wisdom books as a series of essays, taking the system into robots and kid-friendly environments, and eventually an "intelligent textbook" with a language model guiding learners. He says he has joined a lab at MIT that sponsors the work and is hiring.

Quotes come from YouTube's auto-generated captions, with non-speech markers removed. Names such as "closure" for Clojure are garbled in the captions, and I haven't quoted those spots.

## Highlights

> It's stuck behind this symbolic filter.

> It's sort of server-side rendering for math and physics.

> the playfulness of go mess around, go find out

## My notes

You watched the talk live and were wowed by Ritchie's demo. The talk is from 2023, and Ritchie's later work isn't covered here. His claims about his system and its history haven't been independently checked.
