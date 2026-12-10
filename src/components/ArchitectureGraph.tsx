import React from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Cpu,
  Database,
  AlertOctagon,
  ArrowUpRight,
  Crosshair,
  Gauge,
  Layers,
  Code2,
} from 'lucide-react';
import type { ArchNode, CodeSpotlight, Milestone } from '../types/chronology';

interface ArchitectureGraphProps {
  milestone: Milestone;
  genesisMilestone: Milestone;
  onInspectFile: (filePath: string, spotlightRange?: { start: number; end: number }) => void;
}

function getNodeStyle(node: ArchNode) {
  if (node.kind === 'reverted' || node.status === 'deleted') {
    return {
      border: 'border-rose-500/50 bg-rose-500/10',
      badge: 'text-rose-400 bg-rose-500/15',
      icon: <AlertOctagon className="h-3.5 w-3.5 text-rose-400" />,
    };
  }
  if (node.kind === 'core') {
    return {
      border: 'border-sky-500/50 bg-sky-500/10',
      badge: 'text-sky-400 bg-sky-500/15',
      icon: <Cpu className="h-3.5 w-3.5 text-sky-400" />,
    };
  }
  if (node.kind === 'storage') {
    return {
      border: 'border-emerald-500/40 bg-emerald-500/10',
      badge: 'text-emerald-400 bg-emerald-500/15',
      icon: <Database className="h-3.5 w-3.5 text-emerald-400" />,
    };
  }
  return {
    border: 'border-[var(--rc-border)] bg-[var(--rc-surface)]',
    badge: 'text-[var(--rc-text-muted)] bg-[var(--rc-bg)]',
    icon: <Box className="h-3.5 w-3.5 text-indigo-400" />,
  };
}

export const ArchitectureGraph: React.FC<ArchitectureGraphProps> = ({
  milestone,
  genesisMilestone,
  onInspectFile,
}) => {
  const { archNodes, archEdges, metrics, spotlights } = milestone;
  const nodeMap = new Map(archNodes.map((n) => [n.id, n]));

  const locDelta = metrics.totalLoc - genesisMilestone.metrics.totalLoc;
  const couplingDelta = metrics.couplingScore - genesisMilestone.metrics.couplingScore;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Architectural Telemetry Strip (Commit #1 vs Current) */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--rc-text-muted)]">
            <span className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              Subsystems
            </span>
            <span className="font-mono text-[10px]">
              vs #1: {metrics.modulesCount - genesisMilestone.metrics.modulesCount >= 0 ? '+' : ''}
              {metrics.modulesCount - genesisMilestone.metrics.modulesCount}
            </span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold text-[var(--rc-text)]">
            {metrics.modulesCount} modules
          </div>
        </div>

        <div className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--rc-text-muted)]">
            <span className="flex items-center gap-1.5">
              <Code2 className="h-3.5 w-3.5 text-indigo-400" />
              Codebase Footprint
            </span>
            <span className="font-mono text-[10px] text-emerald-400">
              {locDelta >= 0 ? `+${locDelta}` : locDelta} LOC
            </span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold text-[var(--rc-text)]">
            {metrics.totalLoc.toLocaleString()} LOC
          </div>
        </div>

        <div className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--rc-text-muted)]">
            <span className="flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5 text-amber-400" />
              Coupling Index
            </span>
            <span
              className={`font-mono text-[10px] ${
                couplingDelta <= 0 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {couplingDelta <= 0 ? `${couplingDelta} (cleaner)` : `+${couplingDelta}`}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--rc-bg)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${metrics.couplingScore}%` }}
                className={`h-full rounded-full ${
                  metrics.couplingScore > 65
                    ? 'bg-rose-400'
                    : metrics.couplingScore > 40
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
              />
            </div>
            <span className="font-mono text-xs font-semibold text-[var(--rc-text)]">
              {metrics.couplingScore}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-3.5">
          <div className="text-[11px] text-[var(--rc-text-muted)]">{metrics.perfLabel}</div>
          <div className="mt-1.5 font-mono text-base font-semibold text-sky-400">
            {metrics.perfValue}
          </div>
        </div>
      </div>

      {/* Interactive Morphing Architecture Canvas */}
      <div className="overflow-hidden rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rc-border)] px-4 py-2.5">
          <div>
            <span className="text-xs font-semibold text-[var(--rc-text)]">
              System Architecture Topology — {milestone.versionTag}
            </span>
            <span className="ml-2 font-mono text-[11px] text-[var(--rc-text-muted)]">
              Click any module node to jump into its source code
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10px] text-[var(--rc-text-muted)]">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> added
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> core
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> reverted
            </span>
          </div>
        </div>

        <div className="relative h-[340px] w-full overflow-hidden bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.06)_0%,transparent_70%)]">
          {/* Subtle grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(var(--rc-text-muted) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* SVG Edges */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <marker
                id="arrow-solid"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="4"
                markerHeight="4"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
              </marker>
              <marker
                id="arrow-reverted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="4"
                markerHeight="4"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
              </marker>
            </defs>

            {archEdges.map((edge, idx) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;

              const isSelf = edge.from === edge.to;
              const isRev = edge.style === 'reverted';
              const isDash = edge.style === 'dashed' || isRev;

              if (isSelf) {
                return (
                  <path
                    key={`${edge.from}-${edge.to}-${idx}`}
                    d={`M ${fromNode.x} ${fromNode.y - 8} C ${fromNode.x - 8} ${fromNode.y - 22}, ${fromNode.x + 8} ${fromNode.y - 22}, ${fromNode.x} ${fromNode.y - 8}`}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="0.45"
                    strokeDasharray="1.5 1"
                  />
                );
              }

              const mx = (fromNode.x + toNode.x) / 2;
              const my = (fromNode.y + toNode.y) / 2;

              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={isRev ? '#fb7185' : '#38bdf8'}
                    strokeOpacity={isRev ? 0.65 : 0.45}
                    strokeWidth="0.45"
                    strokeDasharray={isDash ? '1.6 1.2' : undefined}
                    markerEnd={isRev ? 'url(#arrow-reverted)' : 'url(#arrow-solid)'}
                  />
                  {edge.label && (
                    <text
                      x={mx}
                      y={my - 1.5}
                      textAnchor="middle"
                      fontSize="2.3"
                      fill={isRev ? '#fda4af' : '#94a3b8'}
                      className="font-mono"
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Module Nodes */}
          {archNodes.map((node) => {
            const style = getNodeStyle(node);
            return (
              <motion.button
                key={node.id}
                type="button"
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                onClick={() => node.filePath && onInspectFile(node.filePath)}
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`group absolute w-40 rounded-lg border p-2.5 text-left shadow-lg backdrop-blur-md transition hover:scale-[1.03] sm:w-44 ${style.border} ${
                  node.filePath ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1.5 truncate font-mono text-[11px] font-semibold text-[var(--rc-text)]">
                    {style.icon}
                    <span className="truncate">{node.label}</span>
                  </span>
                  {node.filePath && (
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-[var(--rc-text-muted)] opacity-0 transition group-hover:opacity-100" />
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[var(--rc-text-muted)]">
                  {node.summary}
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${style.badge}`}>
                    {node.status}
                  </span>
                  {node.loc && (
                    <span className="font-mono text-[9px] text-[var(--rc-text-muted)]">
                      {node.loc}L
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Guided Code Spotlights */}
      {spotlights.length > 0 && (
        <div>
          <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[var(--rc-text)]">
            <Crosshair className="h-3.5 w-3.5 text-sky-400" />
            <span>Guided Code Spotlights — Jump straight to what changed the architecture</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {spotlights.map((sp: CodeSpotlight) => (
              <button
                key={sp.id}
                type="button"
                onClick={() =>
                  onInspectFile(sp.filePath, { start: sp.startLine, end: sp.endLine })
                }
                className="group flex flex-col justify-between rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 text-left transition hover:border-sky-500/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--rc-text)] group-hover:text-sky-400">
                      {sp.title}
                    </span>
                    <span className="rounded border border-[var(--rc-border)] bg-[var(--rc-bg)] px-2 py-0.5 font-mono text-[10px] text-sky-400">
                      {sp.filePath} L{sp.startLine}–{sp.endLine}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                    {sp.explanation}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
