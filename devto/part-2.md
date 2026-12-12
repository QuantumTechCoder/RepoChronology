---
title: "Show DEV: Building RepoChronology — Interactive Architecture Graphs, Guided Spotlights & Live Sandboxes (PART: 2)"
published: false
series: "RepoChronology"
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/cover-part-2.jpg"
description: "Part 2 of the RepoChronology series: building an interactive pan/zoom/drag Architecture Graph, fixing SVG/Framer Motion layout bugs, Guided Code Spotlights, and zero-backend URL-hash sharing."
tags: showdev, react, tailwindcss, typescript
---

> **Try RepoChronology Live:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)
> **GitHub Repository:** [https://github.com/QuantumTechCoder/RepoChronology](https://github.com/QuantumTechCoder/RepoChronology)
> **If you enjoy this build, please drop a ⭐ on [GitHub](https://github.com/QuantumTechCoder/RepoChronology) — it helps others discover the project!**

Missed **Part 1**? Read it here: [Show DEV: Building RepoChronology — Watch Any GitHub Repo Morph Its Architecture From Commit #1 (PART: 1)](https://dev.to/necoz/show-dev-building-repochronology-watch-any-github-repo-morph-its-architecture-from-commit-1-3520)

---

In **Part 1**, we designed the architecture-first data model (`Milestone`, `ArchNode`, `ArchEdge`, `CodeSpotlight`) and built the Cloudflare Pages edge analyzer that turns raw GitHub trees into architectural chapters.

In **Part 2**, we turn those snapshots into an interactive **Time Machine Workspace** you can scrub, drag, zoom, and annotate in real time.

---

## 1. Interactive Morphing Architecture Graph

Instead of dropping you into a wall of raw text diffs, **RepoChronology** opens directly to the **System Architecture Topology** for each milestone:

![RepoChronology Architecture Graph](https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/architecture-graph.png)

Here is what makes the topology genuinely interactive:
- **Pan, Zoom & Drag Nodes:** Rearrange subsystems freely using Pointer Events (`setPointerCapture`) or zoom into dense multi-module repos.
- **Commit #1 vs. Current Telemetry:** Every chapter compares subsystem count, codebase footprint (LOC), and the **Coupling Index** against `Commit #1` so you can see whether a refactor actually simplified the architecture.
- **Node Inspector:** Clicking any module card highlights its connected edges, dims unrelated connections, and opens an inline inspector with an **Open Code** jump button.

### Engineering War Story: Why Framer Motion & SVG `preserveAspectRatio="none"` Clashed

During development, two subtle layout bugs showed up on the canvas:

1. **Off-center arrows:** We positioned nodes at `(x%, y%)` with `transform: translate(-50%, -50%)` on a `motion.div` that also animated `scale: 0.92 -> 1`. Framer Motion's `scale` overwrote `style.transform`, shifting every card down-right away from its edge anchor.
2. **Stretched SVG labels:** Using `<svg viewBox="0 0 100 100" preserveAspectRatio="none">` caused `<text>` edge labels to stretch horizontally across wide screens.

The fix in `src/components/ArchitectureGraph.tsx`:
- Separate positioning (`-translate-x-1/2 -translate-y-1/2` on an outer wrapper `div`) from the inner `motion.div` animation.
- Render smooth cubic Bezier curves (`M x1 y1 C cx y1, cx y2, x2 y2`) inside the SVG, and render edge labels as crisp HTML pill badges positioned at `(mx%, my%)`:

```tsx
const cx = (p1.x + p2.x) / 2;
return (
  <path
    d={`M ${p1.x} ${p1.y} C ${cx} ${p1.y}, ${cx} ${p2.y}, ${p2.x} ${p2.y}`}
    fill="none"
    stroke={isRev ? '#fb7185' : '#38bdf8'}
    strokeOpacity={isHighlighted ? 0.55 : 0.15}
    strokeWidth={isHighlighted ? '0.45' : '0.3'}
    markerEnd={isRev ? 'url(#arrow-reverted)' : 'url(#arrow-solid)'}
  />
);
```

---

## 2. Guided Code Spotlights & Annotated Diffs

Below every architecture graph, **Guided Code Spotlights** highlight the exact line ranges (`startLine..endLine`) that drove an architectural shift—for example, the 10-line `requestIdleCallback` work loop that turned a blocking recursive VDOM into a 60fps Fiber scheduler:

![RepoChronology Annotated Diff](https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/annotated-diff.png)

Inside `src/components/CodeStage.tsx`:
- **Unified & Side-by-Side Split Diffs** computed via `diffLines` and syntax-highlighted with `prismjs`
- **Spotlight Line Highlighting** that draws a sky-blue ring around the exact lines referenced by a spotlight
- **Snapshot File Explorer** (`src/components/StorySidebar.tsx`) showing the directory tree at that exact point in time with `+` added, `~` modified, and `-` deleted badges

---

## 3. Director's Commentary & Zero-Backend URL-Hash Sharing

Maintainers and educators can click **any line number** in the diff or snapshot view to attach custom markdown notes (`DirectorNote[]`).

Instead of requiring user accounts or a database to share annotated timelines, `src/lib/commentaryExport.ts` encodes the notes into a UTF-8 safe base64 URL hash (`#story=...`) or exports them as portable JSON:

```typescript
export function encodeCommentaryToUrlHash(payload: StoryExportPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return `#story=${btoa(binary)}`;
}
```

Anyone opening that shared URL automatically hydrates the repository and renders your inline Director's Commentary notes on the exact lines you annotated.

---

## 4. Interactive Checkpoint Sandboxes

For our 3 curated stories, the **Live Sandbox** tab (`src/components/LiveCheckpointPreview.tsx`) lets you interact with the architecture at that specific commit:
- **`pico-react`:** Inspect the Virtual DOM / Fiber node tree, compare frame budgets (`28.4ms` blocking vs `1.8ms` microtask-batched), and dispatch live `setState` probes.
- **`inkwell-md`:** Type live Markdown and watch the incremental Block AST tokenizer split headings, code blocks, and paragraphs in real time.
- **`pixelpulse-2d`:** Run a live 60fps HTML5 Canvas simulation and toggle the **Spatial Hash Grid** (`O(n)` vs `O(n²)`) to watch collision checks drop by 99%.

*(And next up, we're expanding Live Sandbox for **any** live public GitHub repo with an interactive byte-size Treemap, StackBlitz commit-SHA embed, and an in-browser Sucrase TypeScript runner!)*

---

## 5. Keyboard-First Time Machine Controls

Built for speed with global shortcuts in `src/App.tsx` and `src/components/CommandPalette.tsx`:
- `←` / `→` to step backward and forward through chapters
- `Space` to auto-play the repository's evolution
- `⌘K` / `Ctrl+K` to jump to any milestone or load any public GitHub repo

---

## Try RepoChronology Live & Star the Repo ⭐

- **Live App:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)
- **GitHub:** [https://github.com/QuantumTechCoder/RepoChronology](https://github.com/QuantumTechCoder/RepoChronology)

Paste any public GitHub repository URL, explore the architecture graphs, and if you find it useful, **drop a ⭐ on GitHub** and share what repo you explored in the comments!
