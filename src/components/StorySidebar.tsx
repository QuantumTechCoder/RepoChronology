import React, { useState } from 'react';
import {
  AlertOctagon,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  GitCommit,
  GitPullRequest,
  User,
  Lightbulb,
} from 'lucide-react';
import type { FileNode, FileStatus, Milestone } from '../types/chronology';

interface StorySidebarProps {
  milestone: Milestone;
  selectedFilePath: string;
  onSelectFile: (file: FileNode) => void;
}

function StatusBadge({ status }: { status: FileStatus }) {
  if (status === 'added') {
    return (
      <span className="rounded bg-emerald-500/15 px-1 font-mono text-[10px] font-semibold text-emerald-400">
        +
      </span>
    );
  }
  if (status === 'modified') {
    return (
      <span className="rounded bg-amber-500/15 px-1 font-mono text-[10px] font-semibold text-amber-400">
        ~
      </span>
    );
  }
  if (status === 'deleted') {
    return (
      <span className="rounded bg-rose-500/15 px-1 font-mono text-[10px] font-semibold text-rose-400">
        -
      </span>
    );
  }
  return null;
}

const FileTreeNode: React.FC<{
  node: FileNode;
  depth: number;
  selectedPath: string;
  onSelect: (file: FileNode) => void;
}> = ({ node, depth, selectedPath, onSelect }) => {
  const [expanded, setExpanded] = useState(true);
  const isDir = node.type === 'dir';
  const isSelected = node.path === selectedPath;

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (isDir) setExpanded(!expanded);
          else onSelect(node);
        }}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className={`flex w-full items-center justify-between rounded-md py-1.5 pr-2 text-left text-xs transition ${
          isSelected
            ? 'bg-sky-500/15 text-sky-400'
            : 'text-[var(--rc-text)] hover:bg-[var(--rc-bg)]/70'
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {isDir ? (
            <>
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--rc-text-muted)]" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--rc-text-muted)]" />
              )}
              {expanded ? (
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-sky-400/80" />
              ) : (
                <Folder className="h-3.5 w-3.5 shrink-0 text-sky-400/80" />
              )}
            </>
          ) : (
            <FileCode2 className="ml-4 h-3.5 w-3.5 shrink-0 text-[var(--rc-text-muted)]" />
          )}
          <span
            className={`truncate font-mono text-[11px] ${
              node.status === 'deleted' ? 'line-through opacity-65' : ''
            }`}
          >
            {node.name}
          </span>
        </span>
        <StatusBadge status={node.status} />
      </button>

      {isDir && expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const StorySidebar: React.FC<StorySidebarProps> = ({
  milestone,
  selectedFilePath,
  onSelectFile,
}) => {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[var(--rc-border)] bg-[var(--rc-surface)]/50 lg:w-[330px] lg:border-b-0 lg:border-r xl:w-[360px]">
      <div className="border-b border-[var(--rc-border)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-400">
            {milestone.versionTag}
          </span>
          <span className="font-mono text-[11px] text-[var(--rc-text-muted)]">
            {milestone.dateRange}
          </span>
          {milestone.primaryCommit.prNumber && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[var(--rc-border)] bg-[var(--rc-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--rc-text-muted)]">
              <GitPullRequest className="h-2.5 w-2.5" />#{milestone.primaryCommit.prNumber}
            </span>
          )}
        </div>

        <h2 className="mt-2.5 text-base font-semibold leading-snug text-[var(--rc-text)]">
          {milestone.title}
        </h2>

        {milestone.kind === 'dead-end' && (
          <div className="mt-3 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <AlertOctagon className="h-3.5 w-3.5" />
              <span>Dead-End / Reverted PR</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-amber-200/90">
              {milestone.deadEndReason ??
                'This experimental branch was reverted to protect mainline architecture.'}
            </p>
          </div>
        )}

        <p className="mt-3 text-xs leading-relaxed text-[var(--rc-text-muted)]">
          {milestone.summary}
        </p>

        <div className="mt-4 rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)]/70 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--rc-text)]">
            <Lightbulb className="h-3.5 w-3.5 text-sky-400" />
            <span>Why This Milestone Happened</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--rc-text-muted)]">
            {milestone.problemStatement}
          </p>
          <ul className="mt-2 space-y-1.5">
            {milestone.architecturalDecisions.map((dec, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--rc-text)]"
              >
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                <span>{dec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[var(--rc-text-muted)]">
          <span className="inline-flex items-center gap-1">
            <User className="h-3 w-3" />
            {milestone.primaryCommit.author}
          </span>
          <span className="inline-flex items-center gap-1">
            <GitCommit className="h-3 w-3" />
            {milestone.primaryCommit.shortSha}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--rc-text-muted)]">
            Snapshot File Explorer
          </span>
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--rc-text-muted)]">
            <span className="text-emerald-400">+add</span>
            <span className="text-amber-400">~mod</span>
            <span className="text-rose-400">-del</span>
          </div>
        </div>

        <div className="space-y-0.5">
          {milestone.files.map((node) => (
            <FileTreeNode
              key={node.path}
              node={node}
              depth={0}
              selectedPath={selectedFilePath}
              onSelect={onSelectFile}
            />
          ))}
        </div>
      </div>
    </aside>
  );
};
