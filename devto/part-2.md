---
title: "Show DEV: Building RepoChronology — Interactive Architecture Graphs, Guided Spotlights & Live Sandboxes (PART: 2)"
published: false
series: "RepoChronology"
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/cover-part-2.jpg"
description: "Part 2 of the RepoChronology series: building an interactive pan/zoom/drag Architecture Graph, Guided Code Spotlights, Annotated Diffs, and Director's Commentary."
tags: showdev, react, tailwindcss, typescript
---

In **Part 1** of the **RepoChronology** series, we built the architecture-first data model and GitHub tree analyzer.

In **Part 2**, we turn those architectural snapshots into an interactive **Time Machine Workspace** you can scrub, drag, zoom, and annotate live at **[https://repochronology.pages.dev/](https://repochronology.pages.dev/)**.

- **Live App:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)
- **GitHub Repo:** [https://github.com/QuantumTechCoder/RepoChronology](https://github.com/QuantumTechCoder/RepoChronology)

---

## 1. Interactive Morphing Architecture Graph

Instead of dropping you into a wall of raw text diffs, RepoChronology opens directly to the **System Architecture Topology** for each milestone:

![RepoChronology Architecture Graph](https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/architecture-graph.png)

- **Pan, Zoom & Drag Nodes:** Rearrange subsystems freely or zoom into dense topologies
- **Commit #1 vs. Current Telemetry:** Watch subsystem count, LOC footprint, and the **Coupling Index** evolve across every chapter
- **Node Inspector:** Click any module card to highlight its connections and jump straight into its source code

---

## 2. Guided Code Spotlights & Annotated Diffs

Below every architecture graph, **Guided Code Spotlights** highlight the exact line ranges (`startLine..endLine`) that caused an architectural shift—for example, the 10-line `requestIdleCallback` work loop that turned a blocking recursive VDOM into a 60fps Fiber scheduler:

![RepoChronology Annotated Diff](https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/annotated-diff.png)

- Switch between **Unified** and **Side-by-Side Split** diffs with PrismJS syntax highlighting
- Browse the **Snapshot File Explorer** with `+` added, `~` modified, and `-` deleted badges
- Click **any line number** in **Director's Commentary Mode** to attach custom markdown notes, then share via URL hash or export as JSON

---

## 3. Keyboard-First Time Machine Controls

- `←` / `→` to step between milestones
- `Space` to auto-play the repository's evolution
- `⌘K` / `Ctrl+K` to jump to any milestone or load a new public GitHub repo

---

## Try RepoChronology Live

Paste any public GitHub repository URL or explore the curated stories at **[https://repochronology.pages.dev/](https://repochronology.pages.dev/)** — and if you like the project, drop a ⭐ on **[QuantumTechCoder/RepoChronology](https://github.com/QuantumTechCoder/RepoChronology)**!
