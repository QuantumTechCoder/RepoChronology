import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, GitCommit, FolderGit2, X, ArrowRight } from 'lucide-react';
import type { RepoStory } from '../types/chronology';
import { FEATURED_STORIES } from '../data/featuredStories';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  activeStory: RepoStory | null;
  onSelectRepo: (repoQuery: string) => void;
  onSelectMilestone: (index: number) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  activeStory,
  onSelectRepo,
  onSelectMilestone,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const lower = query.trim().toLowerCase();
  const filteredRepos = FEATURED_STORIES.filter(
    (r) =>
      r.fullName.toLowerCase().includes(lower) ||
      r.description.toLowerCase().includes(lower)
  );
  const filteredMilestones = (activeStory?.milestones ?? []).filter(
    (m) =>
      m.title.toLowerCase().includes(lower) ||
      m.versionTag.toLowerCase().includes(lower) ||
      m.summary.toLowerCase().includes(lower)
  );

  const looksLikeRepoUrl = query.includes('/') && query.trim().length >= 3;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--rc-border)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--rc-text-muted)]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && looksLikeRepoUrl) {
                    onSelectRepo(query.trim());
                    setQuery('');
                    onClose();
                  }
                }}
                placeholder="Search milestones, featured stories, or paste owner/repo..."
                className="w-full bg-transparent text-sm text-[var(--rc-text)] placeholder-[var(--rc-text-muted)] outline-none"
              />
              <button
                onClick={onClose}
                className="rounded p-1 text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {looksLikeRepoUrl && (
                <button
                  onClick={() => {
                    onSelectRepo(query.trim());
                    setQuery('');
                    onClose();
                  }}
                  className="mb-2 flex w-full items-center justify-between rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2.5 text-left text-xs text-sky-400 transition hover:bg-sky-500/15"
                >
                  <span className="flex items-center gap-2 font-mono">
                    <FolderGit2 className="h-4 w-4" />
                    Analyze GitHub repo: <strong>{query.trim()}</strong>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}

              {activeStory && filteredMilestones.length > 0 && (
                <div className="mb-3">
                  <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                    Milestones in {activeStory.name}
                  </div>
                  {filteredMilestones.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        onSelectMilestone(m.index);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-[var(--rc-bg)]"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <GitCommit className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                        <span className="font-mono text-[11px] text-[var(--rc-text-muted)]">
                          {m.versionTag}
                        </span>
                        <span className="truncate font-medium text-[var(--rc-text)]">
                          {m.title}
                        </span>
                      </div>
                      <span className="ml-2 shrink-0 font-mono text-[10px] text-[var(--rc-text-muted)]">
                        {m.primaryCommit.shortSha}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div>
                <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                  Featured Stories
                </div>
                {filteredRepos.map((repo) => (
                  <button
                    key={repo.id}
                    onClick={() => {
                      onSelectRepo(repo.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-[var(--rc-bg)]"
                  >
                    <div className="truncate">
                      <div className="font-medium text-[var(--rc-text)]">{repo.fullName}</div>
                      <div className="truncate text-[11px] text-[var(--rc-text-muted)]">
                        {repo.description}
                      </div>
                    </div>
                    <span className="ml-3 shrink-0 rounded border border-[var(--rc-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--rc-text-muted)]">
                      {repo.milestones.length} chapters
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
