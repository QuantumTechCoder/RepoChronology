import React from 'react';
import { GitBranch, Search, Sun, Moon, Share2, Download, Sparkles, ArrowLeft } from 'lucide-react';
import type { RepoStory } from '../types/chronology';

interface NavbarProps {
  activeStory: RepoStory | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onGoHome: () => void;
  customNotesCount: number;
  onCopyShareLink: () => void;
  onDownloadJson: () => void;
  shareCopied: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeStory,
  isDark,
  onToggleTheme,
  onOpenCommandPalette,
  onGoHome,
  customNotesCount,
  onCopyShareLink,
  onDownloadJson,
  shareCopied,
}) => {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[var(--rc-border)] bg-[var(--rc-bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {activeStory && (
            <button
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rc-border)] bg-[var(--rc-surface)] px-2.5 py-1 text-xs font-medium text-[var(--rc-text-muted)] transition hover:text-[var(--rc-text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Stories</span>
            </button>
          )}
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 text-left transition hover:opacity-90"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <GitBranch className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-[var(--rc-text)]">
              RepoChronology
            </span>
          </button>

          {activeStory && (
            <div className="hidden items-center gap-2 border-l border-[var(--rc-border)] pl-3 md:flex">
              <span className="font-mono text-xs text-[var(--rc-text-muted)]">
                {activeStory.fullName}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-sky-400">
                <Sparkles className="h-2.5 w-2.5" />
                {activeStory.milestones.length} chapters
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCommandPalette}
            className="inline-flex items-center gap-2 rounded-md border border-[var(--rc-border)] bg-[var(--rc-surface)] px-3 py-1.5 text-xs text-[var(--rc-text-muted)] transition hover:border-sky-500/40 hover:text-[var(--rc-text)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Switch repo or milestone...</span>
            <kbd className="rounded border border-[var(--rc-border)] bg-[var(--rc-bg)] px-1.5 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>

          {activeStory && (
            <>
              <button
                onClick={onCopyShareLink}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rc-border)] bg-[var(--rc-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--rc-text)] transition hover:border-sky-500/40"
              >
                <Share2 className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden lg:inline">{shareCopied ? 'Copied URL!' : 'Share'}</span>
                {customNotesCount > 0 && (
                  <span className="rounded-full bg-sky-500/20 px-1.5 font-mono text-[10px] text-sky-400">
                    {customNotesCount}
                  </span>
                )}
              </button>

              <button
                onClick={onDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--rc-border)] bg-[var(--rc-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--rc-text-muted)] transition hover:text-[var(--rc-text)]"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Export JSON</span>
              </button>
            </>
          )}

          <button
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--rc-border)] bg-[var(--rc-surface)] text-[var(--rc-text-muted)] transition hover:text-[var(--rc-text)]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
