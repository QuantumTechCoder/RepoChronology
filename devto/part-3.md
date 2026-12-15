---
title: "Show DEV: Building RepoChronology — Finding True Commit #1 Across 1,000+ Commit Repos (PART: 3)"
published: false
series: "RepoChronology"
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/RepoChronology/main/devto/assets/cover-part-3.jpg"
description: "Part 3 of the RepoChronology series: how we fixed GitHub's newest-first commit pagination using Link headers to jump straight to Commit #1 in O(1) requests, plus nested Snapshot File Explorer trees."
tags: showdev, opensource, github, typescript
---

> **Try RepoChronology Live:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)
> **GitHub Repository:** [https://github.com/QuantumTechCoder/RepoChronology](https://github.com/QuantumTechCoder/RepoChronology)
> **If you find this useful, please drop a ⭐ on [GitHub](https://github.com/QuantumTechCoder/RepoChronology) — it helps more developers discover the tool!**

Catch up on the series:
- **Part 1:** [Watch Any GitHub Repo Morph Its Architecture From Commit #1 (PART: 1)](https://dev.to/necoz/show-dev-building-repochronology-watch-any-github-repo-morph-its-architecture-from-commit-1-3520)
- **Part 2:** [Interactive Architecture Graphs, Guided Spotlights & Live Sandboxes (PART: 2)](https://dev.to/necoz/show-dev-building-repochronology-interactive-architecture-graphs-guided-spotlights-live-1n79)

---

## The Bug: Why "Commit #1" Was Actually Commit #1,123

When testing **RepoChronology** on a real 1,100+ commit repository (`necoz-oss/is-kit`), something immediately looked wrong: the chapter labeled **Commit #1** was a docs refactor from 2026 instead of the actual `Initial commit` from October 2025!

Why? Because GitHub's `GET /repos/:owner/:repo/commits` endpoint returns commits **newest-first**, and our initial implementation requested:

```typescript
fetch(`${base}/commits?per_page=25`)
```

On a 20-commit demo repo, reversing those 25 commits gave you Commit #1. On a 1,100+ commit repo, reversing the latest 25 commits just gave you **commit `-25`**—completely missing the first 1,100+ commits of architectural history.

---

## The Fix: Jumping Straight to True Commit #1 in 1 Request Using `Link` Headers

Fetching 40+ pages of commits sequentially would blow through unauthenticated GitHub rate limits and take seconds. Instead, we used a classic GitHub REST API trick in `functions/api/chronology.ts` and `src/lib/githubStoryBuilder.ts`:

1. Request **1 commit** (`GET /commits?per_page=1`).
2. Read GitHub's `Link` response header, which includes `rel="last"`:

```http
Link: <https://api.github.com/repositories/.../commits?per_page=1&page=2>; rel="next",
      <https://api.github.com/repositories/.../commits?per_page=1&page=1148>; rel="last"
```

3. Extract `page=1148`—that gives us **both** the exact total commit count (`1,148`) and the exact page of **Commit #1**:

```typescript
function parseLastPage(linkHeader: string | null): number {
  if (!linkHeader) return 1;
  const match = linkHeader.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/i);
  return match ? Math.max(1, parseInt(match[1], 10)) : 1;
}
```

4. Sample 5 true chronological checkpoints in parallel with `Promise.all`:
   - **Commit #1:** `page = totalCommits`
   - **Era 2 (25%):** `page = Math.round(totalCommits * 0.75)`
   - **Era 3 (50%):** `page = Math.round(totalCommits * 0.50)`
   - **Era 4 (75%):** `page = Math.round(totalCommits * 0.25)`
   - **Latest:** `page = 1`

Result: **Zero** wasted pagination, **true `Initial commit`**, and real `1,100+` commit counts in ~300ms.

---

## Bonus Fix: Nested Snapshot File Explorer for Monorepos & Next.js App Router

While inspecting `necoz-oss/is-kit`, we also noticed the Edge API returned a flat list of file basenames—so Next.js App Router routes like `docs/app/a/page.tsx` and `docs/app/b/page.tsx` appeared as 8 identical `page.tsx` rows in the sidebar!

We added `buildNestedTree()` in `functions/api/chronology.ts` to reconstruct the full folder hierarchy (`docs/ → app/ → ... → page.tsx`) with `+` added, `~` modified, and `-` deleted status badges, plus a global `ErrorBoundary` in `src/components/ErrorBoundary.tsx` so unexpected repo payloads never cause a blank screen.

---

## Try It on Your Own Repo ⭐

- **Live App:** [https://repochronology.pages.dev/](https://repochronology.pages.dev/)
- **GitHub:** [https://github.com/QuantumTechCoder/RepoChronology](https://github.com/QuantumTechCoder/RepoChronology)

Paste any 1,000+ commit GitHub repo into **RepoChronology** and watch it jump all the way back to **Commit #1**. If you like the project, **star the repo on GitHub ⭐**!
