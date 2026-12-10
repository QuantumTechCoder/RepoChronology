# RepoChronology

**Watch any public GitHub repository morph its architecture from Commit #1 to its latest release.**

**Live App:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)

---

## Why RepoChronology?

GitHub commit history shows *what lines changed*. **RepoChronology** shows *how the system architecture evolved*:

- **Morphing Architecture Graph:** Watch subsystems appear, split, and rewire across milestones—or glow red and get pruned on reverted dead-end branches. Click any module node to jump directly to its source code.
- **Architectural Telemetry:** Track subsystem count, codebase footprint, coupling index, and runtime benchmarks from Commit #1 to the latest release.
- **Guided Code Spotlights:** Jump straight to the exact line ranges that drove each architectural shift.
- **Annotated Diffs & Full Snapshots:** Unified and side-by-side split diffs with PrismJS syntax highlighting and full raw file snapshots.
- **Interactive Checkpoint Sandboxes:** Test a Fiber time-slicing scheduler, edit Markdown in a live Block AST tokenizer, or toggle a 60fps Spatial Hash Grid in a 2D Canvas engine.
- **Director's Commentary Mode:** Click any line number to attach markdown notes, then share via URL hash or export as JSON.

---

## Local Development

```bash
npm install
npm run dev
```
