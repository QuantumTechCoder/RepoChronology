---
title: "Show DEV: Building RepoChronology — Watch Any GitHub Repo Morph Its Architecture From Commit #1 (PART: 1)"
published: false
series: "RepoChronology"
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/cover-part-1.jpg"
description: "GitHub commit history shows what lines changed—not how the system architecture evolved. Here's how I built RepoChronology to turn any public repo into an interactive architectural story."
tags: showdev, opensource, typescript, webdev
---

Have you ever opened a 50,000-star open-source repository and tried to understand *how* it actually got there?

Scrolling through `git log` gives you thousands of typo fixes, dependency bumps, and merge commits. It shows you **what lines changed**, not **why the architecture morphed** from a 50-line prototype into a modular system—or which experimental branches turned out to be dead ends.

So I built **RepoChronology** — an interactive Architectural Time Machine for GitHub.

- **Try it live:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)
- **Source code:** [https://github.com/QuantumTechCoder/RepoChronology](https://github.com/QuantumTechCoder/RepoChronology)

![RepoChronology Landing Hero](https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/landing-hero.png)

---

## Why Flat Commit History Isn't Enough

When learning a codebase, you don't want 400 raw diffs. You want **chapters**:

1. **Genesis (`Commit #1`)** — What was the simplest possible prototype?
2. **Inflection Points (`Refactor`)** — When did a monolith split into subsystems, or a recursive renderer become a Fiber scheduler?
3. **Dead Ends (`Reverted PR`)** — What experiments failed and why were they rolled back?
4. **Release (`v1.0.0`)** — How did the final architecture stabilize?

---

## Part 1: The Architecture-First Data Model

Instead of storing a flat list of commits, every checkpoint in `RepoChronology` (`src/types/chronology.ts`) models a complete architectural snapshot:

```typescript
export interface Milestone {
  id: string;
  versionTag: string;
  kind: 'genesis' | 'feature' | 'refactor' | 'dead-end' | 'release';
  problemStatement: string;
  architecturalDecisions: string[];
  deadEndReason?: string;
  archNodes: ArchNode[];      // Subsystem topology nodes
  archEdges: ArchEdge[];      // Directional dependency/flow edges
  metrics: ArchMetrics;       // Modules, LOC, coupling index
  spotlights: CodeSpotlight[]; // Line-range callouts
  files: FileNode[];          // Snapshot file tree (+ / ~ / -)
}
```

---

## Fetching Real GitHub Trees & Raw Snapshots at the Edge

For any public GitHub URL you paste into [repochronology.pages.dev](https://repochronology.pages.dev/), our edge endpoint (`/functions/api/chronology.ts`) and client analyzer (`src/lib/githubStoryBuilder.ts`):

1. Sample chronological checkpoints from Commit #1 to the latest commit
2. Fetch the **full recursive Git tree** (`/git/trees/:sha?recursive=1`) at each checkpoint to synthesize real subsystem module graphs (`src/core`, `packages/*`, etc.)
3. Pull full raw file contents from `raw.githubusercontent.com` so the **Full Snapshot** view shows real source code, not just truncated patches
4. Detect `revert` / `rollback` commits and flag them as **Dead-End** chapters

---

## Try It Right Now (Zero Setup)

RepoChronology ships with 3 curated, zero-config architectural stories (`pico-react`, `inkwell-md`, `pixelpulse-2d`) plus live support for any public GitHub repository.

👉 **Open the Time Machine:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)

In **Part 2** of this series, we'll dive into the interactive **Morphing Architecture Graph**, **Guided Code Spotlights**, and **Director's Commentary Mode**.
