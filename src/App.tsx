import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  DiffViewMode,
  DirectorNote,
  FileNode,
  RepoStory,
  StageTab,
} from './types/chronology';
import { loadRepoStory } from './lib/githubStoryBuilder';
import {
  decodeCommentaryFromUrlHash,
  downloadStoryJson,
  encodeCommentaryToUrlHash,
} from './lib/commentaryExport';
import { Navbar } from './components/Navbar';
import { LandingHero } from './components/LandingHero';
import { TimelineScrubber } from './components/TimelineScrubber';
import { StorySidebar } from './components/StorySidebar';
import { CodeStage } from './components/CodeStage';
import { CommandPalette } from './components/CommandPalette';
import { ErrorBoundary } from './components/ErrorBoundary';

function findFileByPath(nodes: FileNode[], targetPath: string): FileNode | null {
  for (const node of nodes) {
    if (node.type === 'file' && node.path === targetPath) return node;
    if (node.children) {
      const found = findFileByPath(node.children, targetPath);
      if (found) return found;
    }
  }
  return null;
}

function findFirstFile(nodes: FileNode[]): FileNode | null {
  for (const node of nodes) {
    if (node.type === 'file') return node;
    if (node.children) {
      const found = findFirstFile(node.children);
      if (found) return found;
    }
  }
  return null;
}

export function App() {
  const [isDark, setIsDark] = useState(true);
  const [activeStory, setActiveStory] = useState<RepoStory | null>(null);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState(0);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('');
  const [activeTab, setActiveTab] = useState<StageTab>('architecture');
  const [diffMode, setDiffMode] = useState<DiffViewMode>('unified');
  const [spotlightRange, setSpotlightRange] = useState<{ start: number; end: number } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [customNotes, setCustomNotes] = useState<DirectorNote[]>([]);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    const decoded = decodeCommentaryFromUrlHash(window.location.hash);
    if (decoded) {
      loadRepoStory(decoded.repoFullName)
        .then((story) => {
          setCustomNotes(decoded.notes);
          setActiveStory(story);
          setActiveMilestoneIdx(0);
          setSelectedFilePath(story.milestones[0]?.defaultFilePath ?? '');
        })
        .catch(() => {});
    }
  }, []);

  const handleLoadRepo = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    setIsPlaying(false);
    setSpotlightRange(null);
    try {
      const story = await loadRepoStory(query);
      if (!story || !Array.isArray(story.milestones) || story.milestones.length === 0) {
        throw new Error('This repository returned no timeline milestones.');
      }
      setActiveStory(story);
      setActiveMilestoneIdx(0);
      setSelectedFilePath(story.milestones[0]?.defaultFilePath ?? '');
      setActiveTab('architecture');
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load repository.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const currentMilestone = activeStory?.milestones[activeMilestoneIdx] ?? null;
  const genesisMilestone = activeStory?.milestones[0] ?? null;

  const selectMilestone = useCallback(
    (idx: number) => {
      if (!activeStory) return;
      const target = activeStory.milestones[idx];
      setActiveMilestoneIdx(idx);
      setSpotlightRange(null);
      if (target) {
        const match =
          findFileByPath(target.files, target.defaultFilePath) ?? findFirstFile(target.files);
        setSelectedFilePath(match?.path ?? '');
      }
    },
    [activeStory]
  );

  const selectedFile = useMemo(() => {
    if (!currentMilestone) return null;
    return (
      findFileByPath(currentMilestone.files, selectedFilePath) ??
      findFirstFile(currentMilestone.files)
    );
  }, [currentMilestone, selectedFilePath]);

  const mergedNotes = useMemo(() => {
    if (!currentMilestone) return customNotes;
    return [...currentMilestone.inlineAnnotations, ...customNotes];
  }, [currentMilestone, customNotes]);

  useEffect(() => {
    if (!isPlaying || !activeStory) return;
    const timer = window.setInterval(() => {
      setActiveMilestoneIdx((prev) => {
        if (prev >= activeStory.milestones.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeStory]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
        return;
      }

      if (isTyping || !activeStory) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        selectMilestone(Math.min(activeStory.milestones.length - 1, activeMilestoneIdx + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        selectMilestone(Math.max(0, activeMilestoneIdx - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStory, activeMilestoneIdx, selectMilestone]);

  const handleInspectFile = (filePath: string, range?: { start: number; end: number }) => {
    setSelectedFilePath(filePath);
    setSpotlightRange(range ?? null);
    setActiveTab('diff');
  };

  const handleAddNote = (filePath: string, lineNumber: number, markdown: string) => {
    if (!currentMilestone) return;
    const newNote: DirectorNote = {
      id: `custom-${Date.now()}`,
      milestoneId: currentMilestone.id,
      filePath,
      lineNumber,
      author: 'Maintainer',
      markdown,
      createdAt: new Date().toISOString(),
      tag: 'architecture',
    };
    setCustomNotes((prev) => [...prev, newNote]);
  };

  const handleDeleteNote = (noteId: string) => {
    setCustomNotes((prev) => prev.filter((n) => n.id !== noteId));
  };

  const handleCopyShareLink = () => {
    if (!activeStory) return;
    const hash = encodeCommentaryToUrlHash({
      repoFullName: activeStory.fullName,
      exportedAt: new Date().toISOString(),
      notes: customNotes,
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    window.history.replaceState(null, '', hash);
    navigator.clipboard.writeText(shareUrl);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    if (!activeStory) return;
    downloadStoryJson({
      repoFullName: activeStory.fullName,
      exportedAt: new Date().toISOString(),
      notes: [...activeStory.milestones.flatMap((m) => m.inlineAnnotations), ...customNotes],
    });
  };

  return (
    <ErrorBoundary
      onReset={() => {
        setActiveStory(null);
        setIsPlaying(false);
        setError(null);
      }}
    >
      <div className="flex min-h-screen flex-col bg-[var(--rc-bg)] text-[var(--rc-text)]">
      <Navbar
        activeStory={activeStory}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onGoHome={() => {
          setActiveStory(null);
          setIsPlaying(false);
        }}
        customNotesCount={customNotes.length}
        onCopyShareLink={handleCopyShareLink}
        onDownloadJson={handleDownloadJson}
        shareCopied={shareCopied}
      />

      {!activeStory || !currentMilestone || !genesisMilestone ? (
        <LandingHero onLoadRepo={handleLoadRepo} isLoading={isLoading} error={error} />
      ) : (
        <div className="flex flex-1 flex-col">
          <TimelineScrubber
            milestones={activeStory.milestones}
            activeIndex={activeMilestoneIdx}
            onSelectIndex={(idx) => {
              setIsPlaying(false);
              selectMilestone(idx);
            }}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
          />

          <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col lg:flex-row">
            <StorySidebar
              milestone={currentMilestone}
              selectedFilePath={selectedFile?.path ?? ''}
              onSelectFile={(file) => {
                setSelectedFilePath(file.path);
                setSpotlightRange(null);
                if (activeTab === 'architecture' || activeTab === 'preview') {
                  setActiveTab('diff');
                }
              }}
            />

            <CodeStage
              milestone={currentMilestone}
              genesisMilestone={genesisMilestone}
              selectedFile={selectedFile}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              diffMode={diffMode}
              onDiffModeChange={setDiffMode}
              spotlightRange={spotlightRange}
              onInspectFile={handleInspectFile}
              notes={mergedNotes}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          </div>
        </div>
      )}

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        activeStory={activeStory}
        onSelectRepo={handleLoadRepo}
        onSelectMilestone={(idx) => {
          setIsPlaying(false);
          selectMilestone(idx);
        }}
      />
      </div>
    </ErrorBoundary>
  );
}

export default App;
