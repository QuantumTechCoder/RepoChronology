---
title: "Show DEV: Building RepoChronology — Morphing Architecture Graphs, Guided Spotlights & Interactive Sandboxes (PART: 2)"
published: false
description: "Part 2 of building RepoChronology: interactive SVG/Framer Motion architecture graphs, coupling telemetry, guided code spotlights, and live checkpoint sandboxes."
tags: showdev, react, tailwindcss, typescript
---

# Show DEV: Building RepoChronology — Morphing Architecture Graphs, Guided Spotlights & Interactive Sandboxes (PART: 2)

In [Part 1](./part-1.md), we built the architecture-first data model and GitHub tree analyzer. In **Part 2**, we bring the **Architectural Cinema** UI to life at **[https://repochronology.pages.dev/](https://repochronology.pages.dev/)**.

---

## 1. Interactive Architecture Topology (`ArchitectureGraph.tsx`)

Instead of opening to a wall of raw diffs, RepoChronology opens to the **Architecture Graph** for each milestone:
- Animated module nodes (`entry`, `core`, `module`, `storage`, `reverted`) connected by directional SVG edges
- **Commit #1 vs Current** telemetry strip showing subsystem growth, LOC delta, and a live Coupling Index meter
- **Guided Code Spotlights** that highlight the exact line range in the Annotated Diff when clicked

---

## 2. Interactive Checkpoint Sandboxes (`LiveCheckpointPreview.tsx`)

- **React Fiber (`pico-react`):** Inspect the Virtual DOM / Fiber node graph and dispatch live state updates
- **Markdown AST (`inkwell-md`):** Type live Markdown and watch the block tokenizer split headings, code, and paragraphs in real time
- **2D Game Engine (`pixelpulse-2d`):** Toggle the **Spatial Hash Grid** (`O(n)` vs `O(n²)`) on a live 60fps HTML5 Canvas simulation and watch collision checks drop by 99%

---

## 3. Try It Live

Explore the featured stories or paste any public GitHub repo at **[https://repochronology.pages.dev/](https://repochronology.pages.dev/)**!
