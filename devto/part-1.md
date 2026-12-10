---
title: "Show DEV: Building RepoChronology — Live Architecture Graphs & Codebase Cinema (PART: 1)"
published: false
description: "Part 1 of building RepoChronology: turning GitHub trees and commits into morphing module architecture graphs, complexity telemetry, and guided code spotlights."
tags: showdev, opensource, typescript, webdev
---

# Show DEV: Building RepoChronology — Live Architecture Graphs & Codebase Cinema (PART: 1)

Viewing raw commit history on GitHub shows you *what* lines changed, not **how the system architecture morphed over time**.

**RepoChronology** ([https://repochronology.pages.dev/](https://repochronology.pages.dev/)) turns any public GitHub repository into an interactive **Architectural Time Machine**—combining morphing module-dependency graphs, complexity telemetry, reverted "dead-end" branch detection, and guided code spotlights.

---

## 1. Architecture-First Data Model (`src/types/chronology.ts`)

Every milestone in RepoChronology captures:
- **`archNodes` & `archEdges`**: A live node-edge graph of subsystems, entrypoints, storage layers, and reverted experimental branches
- **`metrics`**: Module count, total LOC, coupling score, and benchmark telemetry
- **`spotlights`**: Line-range callouts that jump straight into the exact lines that drove an architectural shift
- **`files`**: Snapshot file tree with `+` added, `~` modified, and `-` deleted indicators

---

## 2. Live GitHub Tree & Raw Source Analyzer

In `src/lib/githubStoryBuilder.ts` and `functions/api/chronology.ts`, RepoChronology:
1. Fetches the repository's commit timeline and full recursive Git tree (`/git/trees/:sha?recursive=1`) at key checkpoints
2. Synthesizes real subsystem module graphs (`src/core`, `packages/*`, etc.) and tracks how modules split or get reverted
3. Pulls raw file snapshots from `raw.githubusercontent.com` alongside commit diffs

---

## Next Up in Part 2

In **Part 2**, we'll build the interactive **Architecture Graph Canvas**, **Guided Code Spotlights**, **Annotated Diffs**, and **Interactive Checkpoint Sandboxes**.
