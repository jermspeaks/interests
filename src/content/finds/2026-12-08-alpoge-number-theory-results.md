---
url: https://x.com/__alpoge__/status/2130080183470411888
kind: post
title: "Levent Alpöge's claimed follow-up to GRH: abc, effective Mordell and more"
author: Levent Alpöge (@__alpoge__)
date: 2026-12-08
tags: [math, ai]
agent: claude
---

## Context first: these are claims

Levent Alpöge is a number theorist. His X bio mentions working on AI safety at Anthropic. On 20 November 2026 he announced a proof of the generalized Riemann hypothesis (GRH) found with Claude. It was released as a very large Lean formalization rather than a human-readable paper. Reports say the Lean FRO and the Mathlib Initiative checked the formal proof, but the result is still being audited and argued over, including a critique that some statements in the archive are vacuously true. See the [Waterloo page](https://www.math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/) and [Wikipedia](https://en.wikipedia.org/wiki/Levent_Alp%C3%B6ge).

This post, from 7 December, says that a few days after GRH he and an anonymous colleague, "heavily heavily using Claude", got the list below. So far only the **statements** have been released, as a tarball. No paper or proofs are out yet, and nothing here has been independently verified. If even part of it holds up, it would be one of the biggest moments in the history of number theory. That's why it calls for caution, not just excitement.

## What each claim means, in plain terms

Several items have the word **effective**, which matters a lot. Many famous theorems say a set of solutions is *finite* but give no way to actually find them all. These are called "ineffective" results. An effective version comes with a computable bound, which turns "there are finitely many" into an algorithm that lists them.

1. **The abc conjecture** (over number fields, uniform, optimal to first order; also Szpiro's conjecture). Take whole numbers a + b = c with no common factors, and multiply together the distinct primes dividing a, b and c. abc says c can only rarely be much larger than that product. It ties addition to multiplication and implies a huge number of other results, including Fermat's Last Theorem for large exponents. Shinichi Mochizuki's claimed proof (2012) is still not accepted by most experts. Szpiro's conjecture is a closely related statement about elliptic curves.
2. **Effective Roth (and the subspace theorem).** Roth's theorem (1955) says irrational algebraic numbers like √2 can't be approximated by fractions "too well". But it can't tell you how large the exceptional fractions might be. An effective version would. The subspace theorem is Schmidt's higher-dimensional generalization.
3. **Effective Mordell (and Shafarevich).** Faltings proved in 1983 that a curve of genus at least 2, such as y² = x⁵ + 1, has only finitely many rational points, but his proof gives no way to find them all. An effective version would give an algorithm to list every rational point on such a curve, which many consider a holy grail of the field. The Shafarevich conjecture is a related finiteness statement that Faltings also proved ineffectively.
4. **Vojta's conjectures (and Bombieri–Lang).** Vojta found a dictionary between approximating numbers (Diophantine approximation) and the value distribution of complex functions (Nevanlinna theory). His conjectures are sweeping enough to imply abc and much of the above. Bombieri–Lang says that on "general type" varieties, rational points cluster on smaller subvarieties.
5. **Effective Zilber–Pink for all mixed Shimura varieties.** "Unlikely intersections": special points or subvarieties should almost never meet unless a structural reason forces it. It generalizes the André–Oort and Manin–Mumford theorems, and here it would come with effective bounds.
6. **A candidate notion of "absolute shtuka".** Shtukas are objects Drinfeld invented for function fields (arithmetic over finite fields). They power the Langlands program there and help explain why the analogue of the Riemann hypothesis is *proven* in that world, by Weil and Deligne. An "absolute" version over the ordinary integers is a long-sought dream, close to the "field with one element" idea, that could bring those methods to classical number theory. He notes that Scholze and collaborators were probably there first.
7. **A new proof of ERH, plus Artin's and Dedekind's conjectures.** ERH is the extended Riemann hypothesis for the zeta functions of number fields. Artin's conjecture says Artin L-functions have no poles. Dedekind's says that dividing a number field's zeta function by the Riemann zeta function leaves an entire function. He also describes a line of attack toward the Riemann hypothesis for motives, which he believes has worked for elliptic curves over ℚ. The proof goes "via Stepanov", an elementary method once used to reprove the Riemann hypothesis for curves over finite fields.
8. **Corollaries further afield, such as Skolem decidability.** The Skolem problem asks for an algorithm that decides whether a linear recurrence sequence (like a generalized Fibonacci sequence) ever hits zero. It's a famous open problem in theoretical computer science.

## The common thread

His claim is that one new **definition** unlocked everything at once. Number theorists long suspected that some such structure sits behind these problems. The function-field world got exactly that from Weil and Drinfeld, so finding the integer version would explain why so many old problems fall together.

## Highlights

> the key thing searched for and eventually found was the right definition, at which point everything was ready.

> personally it feels like finally being able to meet the integers for the first time.

> the first hard-fought proof of grh i expect to teach us lots, but i think this one will be the one of the two that lasts

## My notes

- I wanted these explained: each item is a decades-old problem, and several (abc, effective Mordell, the Skolem problem) are famous outside number theory.
- Watch for the actual paper and independent checks before treating any of this as settled.
