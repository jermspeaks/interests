---
url: https://www.construction-physics.com/p/the-structure-of-technological-search
kind: article
title: "The Structure of Technological Search"
author: Brian Potter
date: 2026-12-10
tags: [invention, engineering]
agent: claude
---

## Summary

Brian Potter (Construction Physics) continues his series on treating invention as a search problem, this time looking at how that search is structured.

**Technologies are trees.** Frank Whittle's W.1 jet engine breaks down into a compressor, combustion chambers, a turbine and a nozzle. The compressor breaks down into an impeller, a diffuser and a casing, the impeller into blades, a shaft and bearings, and so on, down to shaped materials that trigger physical phenomena.

**Invention searches a bigger tree.** Before the jet engine existed, you could map every way to push an aircraft against the air: mechanically (a propeller), with a heat-engine cycle (compress, heat and expand a gas), or electromagnetically. Each option branches into implementations: compression by a compressor or by ram air, heat from combustion, a nuclear reaction or focused sunlight. This is Ed Boyden's tiling tree. Any specific technology, like Whittle's engine, is a sub-tree of this tree of possibilities.

**It's an and-or tree.** At OR branches you pick one child (one way to push against the air); at AND branches you need every child (compression *and* heating *and* expansion). A technological concept is a partly fleshed-out sub-tree: Whittle knew he needed a compressor, combustor, turbine and nozzle, but not the blade materials or diffuser geometry.

**Searching it.** AO*, a variant of A*, expands whichever node looks most promising under some heuristic and re-evaluates as it goes. Chester Carlson did something like this on the way to xerography: he ruled out photography (if it worked, someone would have done it) and ink-dissolving chemicals by reasoning alone, tried photoelectric currents (too small), then static charges, which worked. Scientific knowledge helps most when it rules out branches high in the tree, for example by bounding what a phenomenon could do even with every constraint but physics relaxed.

**Search costs money.** AO* ignores the cost of expanding a node, so Potter borrows Martin Weitzman's 1979 "Pandora's rule": rank options by a reservation price, z = V − C/P (value minus the cost of opening the box divided by its probability of success). Things that fall out of this:

- **Cheap tests are valuable.** The Wright brothers tested wing warping on a kite before building a full-size glider.
- **AND branches multiply risk.** Five elements at 75% each give about a 24% chance that everything works. So Apollo used existing technology wherever possible, Concorde stuck with aluminum, programs keep an "innovation budget", and Dan McKinley's "Choose Boring Technology" gives a company three innovation tokens.
- **Turn ANDs into ORs** for the riskiest parts: the Manhattan Project pursued several fissile materials, separation methods and assembly methods at once; the Sidewinder team tried several sensors.
- **Test pieces in isolation.** The Wrights solved control on gliders before adding an engine.

**Where the model breaks.** The real tree isn't fixed (new phenomena add nodes, and progress changes costs and odds), and nodes aren't independent (high K in Kauffman's NK model). And how you draw the tree is a choice. Potter suggests ordering it by context-dependence: put the least context-dependent elements (basic physical phenomena) at the top and context-dependent choices (fuel, material) near the bottom, so whole branches can be ruled in or out at once. Organizing the engine tree by fuel first would scatter the same impractical options across many branches.

## Highlights

> Traversing an and-or tree means finding some path to the bottom-level leaves of the tree, selecting one child at every OR node and every child at every AND node along the way.

> More generally, the higher up on the possibility tree we can rule out some particular approach, the more efficient our technological search will be.

> If a concept can’t work in the minimal-constraint case, it can’t ever work in any specific implementation.

> A potentially very high-performance technology may not be worth exploring if its probability of success is too low or the cost of expanding the node is too high.

> In this same vein, the structure of our technological and-or tree isn’t written into the fabric of the universe.

## My notes

Saved for the framing of inventions as trees: OR nodes where one option has to work, AND nodes where all of them do.

Related:

- Ed Boyden's tiling tree method, which the possibility tree is built on: https://engineeringx.substack.com/p/the-tiling-tree-method
- Dan McKinley, "Choose Boring Technology" (innovation tokens): https://mcfunley.com/choose-boring-technology
- Earlier posts in Potter's series: [Technology as a search problem](https://www.construction-physics.com/p/technology-as-a-search-problem), [The invention algorithm](https://www.construction-physics.com/p/the-invention-algorithm)
- [Speculative Design in Unreasonable Times](/t/2026-12-09-speculative-design-unreasonable-times/), another take on exploring a space of possibilities
