import React from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  GitBranch,
  AlertOctagon,
  Flag,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { Milestone, MilestoneKind } from '../types/chronology';

interface TimelineScrubberProps {
  milestones: Milestone[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

function getKindIcon(kind: MilestoneKind) {
  switch (kind) {
    case 'genesis':
      return <Flag className="h-3 w-3 text-emerald-400" />;
    case 'refactor':
      return <Wrench className="h-3 w-3 text-sky-400" />;
    case 'dead-end':
      return <AlertOctagon className="h-3 w-3 text-amber-400" />;
    case 'release':
      return <Sparkles className="h-3 w-3 text-cyan-400" />;
    default:
      return <GitBranch className="h-3 w-3 text-indigo-400" />;
  }
}

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  milestones,
  activeIndex,
  onSelectIndex,
  isPlaying,
  onTogglePlay,
}) => {
  const canPrev = activeIndex > 0;
  const canNext = activeIndex < milestones.length - 1;

  return (
    <section className="border-b border-[var(--rc-border)] bg-[var(--rc-surface)]/80 px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
        <div className="flex items-center justify-between gap-2 lg:justify-start">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => canPrev && onSelectIndex(activeIndex - 1)}
              disabled={!canPrev}
              title="Previous milestone (Left Arrow)"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--rc-border)] bg-[var(--rc-bg)] text-[var(--rc-text)] transition hover:border-sky-500/40 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              title="Play/Pause evolution (Space)"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 px-3 text-xs font-medium text-sky-400 transition hover:bg-sky-500/25"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play Story</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => canNext && onSelectIndex(activeIndex + 1)}
              disabled={!canNext}
              title="Next milestone (Right Arrow)"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--rc-border)] bg-[var(--rc-bg)] text-[var(--rc-text)] transition hover:border-sky-500/40 disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <span className="font-mono text-[11px] text-[var(--rc-text-muted)] lg:hidden">
            {activeIndex + 1} / {milestones.length}
          </span>
        </div>

        <div className="relative flex-1 overflow-x-auto pb-1">
          <div className="grid min-w-[540px] grid-flow-col auto-cols-fr gap-2">
            {milestones.map((m, idx) => {
              const isActive = idx === activeIndex;
              const isDeadEnd = m.kind === 'dead-end';

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  className={`group relative flex flex-col justify-between rounded-lg border px-3 py-2 text-left transition ${
                    isActive
                      ? 'border-sky-500/50 bg-[var(--rc-bg)]'
                      : 'border-[var(--rc-border)] bg-[var(--rc-bg)]/40 hover:border-[var(--rc-text-muted)]/40'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-milestone-ring"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-sky-400/60"
                    />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {getKindIcon(m.kind)}
                      <span
                        className={`font-mono text-[10px] font-medium ${
                          isDeadEnd ? 'text-amber-400' : 'text-[var(--rc-text-muted)]'
                        }`}
                      >
                        {m.versionTag}
                      </span>
                    </div>

                    <div className="flex h-3 items-end gap-0.5">
                      {[0.45, 0.75, 1].map((scale, barIdx) => (
                        <span
                          key={barIdx}
                          style={{
                            height: `${Math.max(20, Math.round(m.sparklineWeight * scale))}%`,
                          }}
                          className={`w-1 rounded-full transition ${
                            isActive
                              ? 'bg-sky-400'
                              : isDeadEnd
                                ? 'bg-amber-400/50'
                                : 'bg-[var(--rc-text-muted)]/35'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-1 truncate text-xs font-medium text-[var(--rc-text)]">
                    {m.title.replace(/^(Refactor|Feature|Release|Dead End|Genesis):\s*/i, '')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden items-center gap-2 font-mono text-[10px] text-[var(--rc-text-muted)] xl:flex">
          <kbd className="rounded border border-[var(--rc-border)] bg-[var(--rc-bg)] px-1.5 py-0.5">
            ←
          </kbd>
          <kbd className="rounded border border-[var(--rc-border)] bg-[var(--rc-bg)] px-1.5 py-0.5">
            →
          </kbd>
          <span>step</span>
          <kbd className="ml-1 rounded border border-[var(--rc-border)] bg-[var(--rc-bg)] px-1.5 py-0.5">
            Space
          </kbd>
          <span>play</span>
        </div>
      </div>
    </section>
  );
};
