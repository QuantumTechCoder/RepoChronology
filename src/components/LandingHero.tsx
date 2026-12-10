import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  GitBranch,
  GitCommit,
  Play,
  Sparkles,
  Star,
  AlertTriangle,
  Layers,
  Code2,
  Loader2,
  Network,
} from 'lucide-react';
import type { RepoStory } from '../types/chronology';
import { FEATURED_STORIES } from '../data/featuredStories';

interface LandingHeroProps {
  onLoadRepo: (query: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const PREVIEW_STEPS = [
  {
    tag: 'Commit #1',
    label: 'Recursive VDOM',
    nodes: ['index.ts', 'createElement.ts', 'render.ts (Blocking)'],
    metric: '28.4ms • Coupling 78',
    color: 'bg-emerald-400',
  },
  {
    tag: 'v0.2.0',
    label: 'Fiber WorkLoop',
    nodes: ['index.ts', 'fiber.ts (Time-Sliced)', 'Atomic Commit -> DOM'],
    metric: '4.2ms • Coupling 44',
    color: 'bg-sky-400',
  },
  {
    tag: 'Dead End',
    label: 'Reverted Proxy Signals',
    nodes: ['render.ts', 'proxySignals.ts (REVERTED)', 'Torn DOM State'],
    metric: 'PR #19 Reverted',
    color: 'bg-rose-400',
  },
  {
    tag: 'v1.0.0',
    label: 'Microtask Batching',
    nodes: ['hooks.ts', 'batch.ts (Microtask)', 'fiber.ts (60fps)'],
    metric: '1.8ms • Coupling 28',
    color: 'bg-cyan-400',
  },
];

export const LandingHero: React.FC<LandingHeroProps> = ({
  onLoadRepo,
  isLoading,
  error,
}) => {
  const [repoUrl, setRepoUrl] = useState('');
  const [previewIdx, setPreviewIdx] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim() || isLoading) return;
    await onLoadRepo(repoUrl.trim());
  };

  const activePreview = PREVIEW_STEPS[previewIdx];

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-24 pt-14 sm:px-6 sm:pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--rc-border)] bg-[var(--rc-surface)] px-3 py-1 text-xs text-[var(--rc-text-muted)]"
          >
            <Network className="h-3.5 w-3.5 text-sky-400" />
            <span>Beyond GitHub Commit History — Architectural Cinema</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="mt-5 text-4xl font-semibold tracking-tight text-[var(--rc-text)] sm:text-5xl lg:text-[54px] lg:leading-[1.08]"
          >
            Watch any codebase{' '}
            <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              morph its architecture
            </span>{' '}
            from Commit #1.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-4 max-w-xl text-base leading-relaxed text-[var(--rc-text-muted)]"
          >
            Don&apos;t scroll through flat commit lists. Scrub through interactive system
            architecture graphs, coupling telemetry, reverted dead-end branches, guided code
            spotlights, and live checkpoint sandboxes.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            onSubmit={handleSubmit}
            className="mt-8"
          >
            <div className="flex flex-col gap-2 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-1.5 shadow-lg sm:flex-row sm:items-center focus-within:border-sky-500/50">
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <GitBranch className="h-4 w-4 shrink-0 text-[var(--rc-text-muted)]" />
                <input
                  type="text"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo (e.g. pmndrs/zustand)"
                  className="w-full bg-transparent font-mono text-sm text-[var(--rc-text)] placeholder-[var(--rc-text-muted)] outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !repoUrl.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Mapping Architecture...</span>
                  </>
                ) : (
                  <>
                    <span>Explore Timeline</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--rc-text-muted)]">
              <span>Try live GitHub repo:</span>
              {['pmndrs/zustand', 'honojs/hono', 'sindresorhus/ky'].map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => {
                    setRepoUrl(`https://github.com/${slug}`);
                    onLoadRepo(slug);
                  }}
                  className="rounded-md border border-[var(--rc-border)] bg-[var(--rc-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--rc-text)] transition hover:border-sky-500/40 hover:text-sky-400"
                >
                  {slug}
                </button>
              ))}
            </div>
          </motion.form>
        </div>

        {/* Interactive Morphing Architecture Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="lg:col-span-5"
        >
          <div className="overflow-hidden rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--rc-border)] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                <span className="ml-2 font-mono text-[11px] text-[var(--rc-text-muted)]">
                  pico-react • Architecture Graph
                </span>
              </div>
              <span className="font-mono text-[10px] text-sky-400">{activePreview.metric}</span>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-4 gap-1.5">
                {PREVIEW_STEPS.map((step, i) => (
                  <button
                    key={step.tag}
                    type="button"
                    onClick={() => setPreviewIdx(i)}
                    className={`rounded-lg border p-2 text-left transition ${
                      previewIdx === i
                        ? 'border-sky-500/50 bg-sky-500/10'
                        : 'border-[var(--rc-border)] bg-[var(--rc-bg)]/60 hover:border-[var(--rc-text-muted)]/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${step.color}`} />
                      <span className="font-mono text-[10px] text-[var(--rc-text-muted)]">
                        {step.tag}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[11px] font-medium text-[var(--rc-text)]">
                      {step.label}
                    </div>
                  </button>
                ))}
              </div>

              {/* Morphing Node Pipeline */}
              <div className="mt-4 flex flex-col gap-2 rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--rc-text-muted)]">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-sky-400" />
                    Live Topology
                  </span>
                  <span>{activePreview.tag}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  {activePreview.nodes.map((n, idx) => (
                    <React.Fragment key={n}>
                      <motion.div
                        layout
                        className={`flex-1 truncate rounded-md border px-2.5 py-2 text-center font-mono text-[10px] ${
                          n.includes('REVERTED')
                            ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                            : 'border-sky-500/30 bg-[var(--rc-surface)] text-[var(--rc-text)]'
                        }`}
                      >
                        {n}
                      </motion.div>
                      {idx < activePreview.nodes.length - 1 && (
                        <ArrowRight className="h-3 w-3 shrink-0 text-sky-400/60" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onLoadRepo('featured-pico-react')}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] py-2 text-xs font-medium text-[var(--rc-text)] transition hover:border-sky-500/40 hover:text-sky-400"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Open Full Architecture Time Machine</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      <section className="mt-20">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[var(--rc-text)]">
              Featured Architectural Stories
            </h2>
            <p className="mt-1 text-sm text-[var(--rc-text-muted)]">
              Zero-config timelines with morphing architecture diagrams, guided code spotlights,
              dead-end branches, and interactive sandboxes.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--rc-text-muted)]">
            3 curated timelines • Ready instantly
          </span>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {FEATURED_STORIES.map((story: RepoStory, idx) => (
            <motion.button
              key={story.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 * idx }}
              onClick={() => onLoadRepo(story.id)}
              className="group flex flex-col justify-between rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5 text-left transition hover:border-sky-500/40 hover:bg-[var(--rc-surface-elevated)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rc-border)] bg-[var(--rc-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--rc-text-muted)]">
                    <Code2 className="h-3 w-3 text-sky-400" />
                    {story.language}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--rc-text-muted)]">
                    <Star className="h-3.5 w-3.5 text-amber-400" />
                    {story.stars.toLocaleString()}
                  </span>
                </div>

                <h3 className="mt-4 font-mono text-base font-semibold text-[var(--rc-text)] group-hover:text-sky-400">
                  {story.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                  {story.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--rc-border)] pt-3.5 text-xs">
                <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--rc-text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="h-3 w-3 text-sky-400" />
                    {story.milestones.length} chapters
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitCommit className="h-3 w-3" />
                    {story.totalCommits} commits
                  </span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--rc-text-muted)] transition group-hover:translate-x-0.5 group-hover:text-sky-400" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </main>
  );
};
