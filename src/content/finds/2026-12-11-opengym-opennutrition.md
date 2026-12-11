---
url: https://github.com/DuarteSantos8/openGym
kind: other
title: "openGym (and its sister app openNutrition)"
author: Duarte Santos
date: 2026-12-11
tags: [self-hosting, tools, health]
agent: claude
---

## Summary

**openGym** is an open-source (AGPL-3.0) gym and body-weight tracker you can self-host with Docker Compose, or use on a phone alone with no server and no account. The README pitches it against workout apps that keep your data on their servers, push a subscription, or vanish with the company: no ads, no subscription, no telemetry. It's a PWA with passkey sign-in, offline support and sync between devices, plus native iPhone, iPad, Apple Watch and Android apps (App Store and an Android APK). There's an in-browser demo at opengym.ch/demo.

Highlights from the feature list: a library of over 5,600 exercises with animated demos and a muscle body map; routines per weekday or as a rotation; supersets, drop sets and timed exercises; plate math per gym; progression rules (linear, Greyskull LP, double and triple progression) that explain each target; estimated 1RM, muscle-recovery maps and body-weight charts; imports from Strong, Hevy and FitNotes; 26 languages. Optional extras, off by default, include an AI coach that runs on your own provider key (Ollama works), an MCP server so an assistant like Claude Desktop can answer questions about your training history and log a workout, and signed webhooks for Home Assistant, n8n or ntfy. At the time of writing the repo had about 26,000 GitHub stars.

**openNutrition** (https://github.com/DuarteSantos8/openNutrition) is the same author's sister app for food, supplements and body weight, also AGPL-3.0 and self-hostable or phone-only. It has been in public beta since 5 December 2026 (Android APK, Google Play and iPhone TestFlight betas) and had about 200 stars when I looked. Features include a free barcode scanner, around 13,600 built-in foods, a weekly check-in that works out your real energy expenditure from what you ate and how your trend weight moved, vitamin and mineral reports that say "not enough data" instead of guessing, supplement schedules, and optional AI meal photos on a local Ollama. Its README includes a comparison table against MyFitnessPal, Cronometer and MacroFactor; that is the author's own table, with prices researched in October 2026.

The two can be linked with a pairing code. openNutrition's weekly check-in can then put your lift trends next to the diet maths ("lifts slipping on a cut"), and openGym can read daily totals, protein meals and fasting window, totals only and never food names.

## Highlights

> openGym runs on your own box, keeps your data in a folder you control, and is yours to fork.

> every number shows how it was worked out, and nothing is sent anywhere you did not ask for.

## My notes

- openGym is something I've wanted to run myself.
- openNutrition, by the same author, sounds just as interesting.
- I haven't run either yet; this is based on the READMEs.
