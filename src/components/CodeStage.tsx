import React, { useMemo, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-css';
import { diffLines } from 'diff';
import {
  Columns2,
  Rows3,
  FileCode,
  GitCompare,
  PlayCircle,
  Network,
  MessageSquarePlus,
  MessageSquareText,
  Copy,
  Check,
  X,
} from 'lucide-react';
import type {
  DiffViewMode,
  DirectorNote,
  FileNode,
  Milestone,
  StageTab,
} from '../types/chronology';
import { LiveCheckpointPreview } from './LiveCheckpointPreview';
import { ArchitectureGraph } from './ArchitectureGraph';

interface CodeStageProps {
  milestone: Milestone;
  genesisMilestone: Milestone;
  selectedFile: FileNode | null;
  activeTab: StageTab;
  onTabChange: (tab: StageTab) => void;
  diffMode: DiffViewMode;
  onDiffModeChange: (mode: DiffViewMode) => void;
  spotlightRange: { start: number; end: number } | null;
  onInspectFile: (filePath: string, range?: { start: number; end: number }) => void;
  notes: DirectorNote[];
  onAddNote: (filePath: string, lineNumber: number, markdown: string) => void;
  onDeleteNote: (noteId: string) => void;
}

interface DiffLineRow {
  lineNumber: number;
  oldLineNumber?: number;
  type: 'added' | 'removed' | 'context';
  text: string;
}

function highlightLine(code: string, lang: string): string {
  const grammar = Prism.languages[lang] ?? Prism.languages.typescript ?? Prism.languages.clike;
  try {
    return Prism.highlight(code || ' ', grammar, lang);
  } catch {
    return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

export const CodeStage: React.FC<CodeStageProps> = ({
  milestone,
  genesisMilestone,
  selectedFile,
  activeTab,
  onTabChange,
  diffMode,
  onDiffModeChange,
  spotlightRange,
  onInspectFile,
  notes,
  onAddNote,
  onDeleteNote,
}) => {
  const [composingLine, setComposingLine] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [copied, setCopied] = useState(false);

  const fileContent = selectedFile?.content ?? '// Select a file from the Snapshot Explorer';
  const previousContent = selectedFile?.previousContent ?? '';
  const lang = selectedFile?.language ?? 'typescript';

  const diffRows = useMemo<DiffLineRow[]>(() => {
    const parts = diffLines(previousContent, fileContent);
    const rows: DiffLineRow[] = [];
    let newLine = 1;
    let oldLine = 1;

    for (const part of parts) {
      const lines = part.value.replace(/\n$/, '').split('\n');
      for (const line of lines) {
        if (part.added) {
          rows.push({ lineNumber: newLine++, type: 'added', text: line });
        } else if (part.removed) {
          rows.push({ lineNumber: newLine, oldLineNumber: oldLine++, type: 'removed', text: line });
        } else {
          rows.push({
            lineNumber: newLine++,
            oldLineNumber: oldLine++,
            type: 'context',
            text: line,
          });
        }
      }
    }
    return rows;
  }, [previousContent, fileContent]);

  const fileNotes = useMemo(() => {
    if (!selectedFile) return [];
    return notes.filter(
      (n) => n.milestoneId === milestone.id && n.filePath === selectedFile.path
    );
  }, [notes, milestone.id, selectedFile]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSaveNote = (lineNumber: number) => {
    if (!selectedFile || !noteDraft.trim()) return;
    onAddNote(selectedFile.path, lineNumber, noteDraft.trim());
    setNoteDraft('');
    setComposingLine(null);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-[var(--rc-bg)]">
      {/* Stage Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rc-border)] bg-[var(--rc-surface)]/40 px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-0.5">
          <button
            type="button"
            onClick={() => onTabChange('architecture')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'architecture'
                ? 'bg-[var(--rc-surface)] text-[var(--rc-text)] shadow-sm'
                : 'text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]'
            }`}
          >
            <Network className="h-3.5 w-3.5 text-sky-400" />
            <span>Architecture Graph</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('diff')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'diff'
                ? 'bg-[var(--rc-surface)] text-[var(--rc-text)] shadow-sm'
                : 'text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5 text-sky-400" />
            <span>Annotated Diff</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('snapshot')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'snapshot'
                ? 'bg-[var(--rc-surface)] text-[var(--rc-text)] shadow-sm'
                : 'text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]'
            }`}
          >
            <FileCode className="h-3.5 w-3.5 text-sky-400" />
            <span>Full Snapshot</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('preview')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'preview'
                ? 'bg-[var(--rc-surface)] text-[var(--rc-text)] shadow-sm'
                : 'text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]'
            }`}
          >
            <PlayCircle className="h-3.5 w-3.5 text-emerald-400" />
            <span>Live Sandbox</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {selectedFile && (activeTab === 'diff' || activeTab === 'snapshot') && (
            <span className="hidden font-mono text-xs text-[var(--rc-text-muted)] sm:inline">
              {selectedFile.path}
            </span>
          )}

          {activeTab === 'diff' && (
            <div className="flex items-center rounded-md border border-[var(--rc-border)] bg-[var(--rc-bg)] p-0.5">
              <button
                type="button"
                onClick={() => onDiffModeChange('unified')}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] transition ${
                  diffMode === 'unified'
                    ? 'bg-[var(--rc-surface)] text-[var(--rc-text)]'
                    : 'text-[var(--rc-text-muted)]'
                }`}
              >
                <Rows3 className="h-3 w-3" />
                <span>Unified</span>
              </button>
              <button
                type="button"
                onClick={() => onDiffModeChange('split')}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] transition ${
                  diffMode === 'split'
                    ? 'bg-[var(--rc-surface)] text-[var(--rc-text)]'
                    : 'text-[var(--rc-text-muted)]'
                }`}
              >
                <Columns2 className="h-3 w-3" />
                <span>Split</span>
              </button>
            </div>
          )}

          {(activeTab === 'diff' || activeTab === 'snapshot') && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--rc-border)] bg-[var(--rc-surface)] px-2.5 py-1 text-[11px] text-[var(--rc-text-muted)] transition hover:text-[var(--rc-text)]"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
        </div>
      </div>

      {(activeTab === 'diff' || activeTab === 'snapshot') && (
        <div className="flex items-center justify-between border-b border-[var(--rc-border)] bg-sky-500/5 px-4 py-1.5 text-[11px] text-[var(--rc-text-muted)] sm:px-5">
          <span className="flex items-center gap-1.5">
            <MessageSquarePlus className="h-3.5 w-3.5 text-sky-400" />
            <span>
              <strong>Director&apos;s Commentary:</strong> Click any line number to attach a
              markdown note.
            </span>
          </span>
          {selectedFile && (
            <span className="font-mono text-[11px]">
              <span className="text-emerald-400">+{selectedFile.additions ?? 0}</span>{' '}
              <span className="text-rose-400">-{selectedFile.deletions ?? 0}</span>
            </span>
          )}
        </div>
      )}

      {/* Stage Body */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'architecture' && (
          <ArchitectureGraph
            milestone={milestone}
            genesisMilestone={genesisMilestone}
            onInspectFile={onInspectFile}
          />
        )}

        {activeTab === 'preview' && <LiveCheckpointPreview milestone={milestone} />}

        {activeTab === 'snapshot' && (
          <div className="font-mono text-xs leading-6">
            {fileContent.split('\n').map((line, idx) => {
              const lineNum = idx + 1;
              const lineNotes = fileNotes.filter((n) => n.lineNumber === lineNum);
              const isSpotlight =
                spotlightRange &&
                lineNum >= spotlightRange.start &&
                lineNum <= spotlightRange.end;

              return (
                <React.Fragment key={lineNum}>
                  <div
                    className={`group flex hover:bg-[var(--rc-surface)]/70 ${
                      isSpotlight ? 'bg-sky-500/15 ring-1 ring-inset ring-sky-500/30' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setComposingLine(composingLine === lineNum ? null : lineNum)}
                      className="w-12 shrink-0 select-none border-r border-[var(--rc-border)] px-3 text-right text-[11px] text-[var(--rc-text-muted)] hover:text-sky-400"
                    >
                      {lineNum}
                    </button>
                    <pre
                      className="flex-1 overflow-x-auto px-4"
                      dangerouslySetInnerHTML={{ __html: highlightLine(line, lang) }}
                    />
                  </div>
                  {renderInlineNotes(
                    lineNum,
                    lineNotes,
                    composingLine,
                    noteDraft,
                    setNoteDraft,
                    handleSaveNote,
                    () => setComposingLine(null),
                    onDeleteNote
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {activeTab === 'diff' && diffMode === 'unified' && (
          <div className="font-mono text-xs leading-6">
            {diffRows.map((row, idx) => {
              const isSpotlight =
                row.type !== 'removed' &&
                spotlightRange &&
                row.lineNumber >= spotlightRange.start &&
                row.lineNumber <= spotlightRange.end;

              const rowBg = isSpotlight
                ? 'bg-sky-500/15 ring-1 ring-inset ring-sky-500/30'
                : row.type === 'added'
                  ? 'bg-emerald-500/10'
                  : row.type === 'removed'
                    ? 'bg-rose-500/10'
                    : '';
              const prefix = row.type === 'added' ? '+' : row.type === 'removed' ? '-' : ' ';
              const lineNotes =
                row.type !== 'removed'
                  ? fileNotes.filter((n) => n.lineNumber === row.lineNumber)
                  : [];

              return (
                <React.Fragment key={idx}>
                  <div className={`group flex ${rowBg} hover:brightness-110`}>
                    <button
                      type="button"
                      disabled={row.type === 'removed'}
                      onClick={() =>
                        setComposingLine(composingLine === row.lineNumber ? null : row.lineNumber)
                      }
                      className="w-12 shrink-0 select-none border-r border-[var(--rc-border)] px-3 text-right text-[11px] text-[var(--rc-text-muted)] hover:text-sky-400 disabled:cursor-default"
                    >
                      {row.type === 'removed' ? row.oldLineNumber : row.lineNumber}
                    </button>
                    <span
                      className={`w-6 shrink-0 select-none text-center ${
                        row.type === 'added'
                          ? 'text-emerald-400'
                          : row.type === 'removed'
                            ? 'text-rose-400'
                            : 'text-[var(--rc-text-muted)]'
                      }`}
                    >
                      {prefix}
                    </span>
                    <pre
                      className="flex-1 overflow-x-auto pr-4"
                      dangerouslySetInnerHTML={{ __html: highlightLine(row.text, lang) }}
                    />
                  </div>
                  {row.type !== 'removed' &&
                    renderInlineNotes(
                      row.lineNumber,
                      lineNotes,
                      composingLine,
                      noteDraft,
                      setNoteDraft,
                      handleSaveNote,
                      () => setComposingLine(null),
                      onDeleteNote
                    )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {activeTab === 'diff' && diffMode === 'split' && (
          <div className="grid min-w-[720px] grid-cols-2 divide-x divide-[var(--rc-border)] font-mono text-xs leading-6">
            <div>
              <div className="border-b border-[var(--rc-border)] bg-[var(--rc-surface)] px-3 py-1 text-[10px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                Previous Snapshot
              </div>
              {(previousContent || '// New file in this milestone').split('\n').map((line, i) => (
                <div key={i} className="flex hover:bg-[var(--rc-surface)]/50">
                  <span className="w-10 shrink-0 select-none border-r border-[var(--rc-border)] px-2 text-right text-[11px] text-[var(--rc-text-muted)]">
                    {i + 1}
                  </span>
                  <pre
                    className="flex-1 overflow-x-auto px-3"
                    dangerouslySetInnerHTML={{ __html: highlightLine(line, lang) }}
                  />
                </div>
              ))}
            </div>
            <div>
              <div className="border-b border-[var(--rc-border)] bg-[var(--rc-surface)] px-3 py-1 text-[10px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                Current Milestone ({milestone.versionTag})
              </div>
              {fileContent.split('\n').map((line, i) => {
                const lineNum = i + 1;
                const lineNotes = fileNotes.filter((n) => n.lineNumber === lineNum);
                return (
                  <React.Fragment key={lineNum}>
                    <div className="flex bg-emerald-500/[0.03] hover:bg-[var(--rc-surface)]/60">
                      <button
                        type="button"
                        onClick={() => setComposingLine(composingLine === lineNum ? null : lineNum)}
                        className="w-10 shrink-0 select-none border-r border-[var(--rc-border)] px-2 text-right text-[11px] text-[var(--rc-text-muted)] hover:text-sky-400"
                      >
                        {lineNum}
                      </button>
                      <pre
                        className="flex-1 overflow-x-auto px-3"
                        dangerouslySetInnerHTML={{ __html: highlightLine(line, lang) }}
                      />
                    </div>
                    {renderInlineNotes(
                      lineNum,
                      lineNotes,
                      composingLine,
                      noteDraft,
                      setNoteDraft,
                      handleSaveNote,
                      () => setComposingLine(null),
                      onDeleteNote
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function renderInlineNotes(
  lineNum: number,
  lineNotes: DirectorNote[],
  composingLine: number | null,
  noteDraft: string,
  setNoteDraft: (v: string) => void,
  onSave: (line: number) => void,
  onCancel: () => void,
  onDelete: (id: string) => void
) {
  return (
    <>
      {lineNotes.map((note) => (
        <div
          key={note.id}
          className="mx-4 my-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 font-sans text-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-medium text-sky-400">
              <MessageSquareText className="h-3.5 w-3.5" />
              <span>Director&apos;s Commentary</span>
              <span className="font-mono text-[10px] text-[var(--rc-text-muted)]">
                • {note.author} • L{note.lineNumber}
              </span>
            </div>
            {note.id.startsWith('custom-') && (
              <button
                type="button"
                onClick={() => onDelete(note.id)}
                className="text-[var(--rc-text-muted)] hover:text-rose-400"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <p className="mt-1 leading-relaxed text-[var(--rc-text)]">{note.markdown}</p>
        </div>
      ))}

      {composingLine === lineNum && (
        <div className="mx-4 my-2 rounded-lg border border-[var(--rc-border)] bg-[var(--rc-surface)] p-3 font-sans">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--rc-text)]">
            <span>Add Director&apos;s Commentary on Line {lineNum}</span>
            <button type="button" onClick={onCancel} className="text-[var(--rc-text-muted)]">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <textarea
            autoFocus
            rows={2}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Explain why this architecture changed..."
            className="w-full rounded-md border border-[var(--rc-border)] bg-[var(--rc-bg)] p-2 text-xs text-[var(--rc-text)] outline-none focus:border-sky-500/50"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded px-2.5 py-1 text-xs text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onSave(lineNum)}
              className="rounded bg-sky-500 px-3 py-1 text-xs font-medium text-slate-950 hover:bg-sky-400"
            >
              Save Note
            </button>
          </div>
        </div>
      )}
    </>
  );
}
