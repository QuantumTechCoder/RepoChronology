import React, { useRef, useState } from 'react';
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
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Move,
} from 'lucide-react';
import type { ArchNode, CodeSpotlight, Milestone } from '../types/chronology';

interface ArchitectureGraphProps {
  milestone: Milestone;
  genesisMilestone: Milestone;
  onInspectFile: (filePath: string, spotlightRange?: { start: number; end: number }) => void;
}

function getNodeStyle(node: ArchNode, isSelected: boolean) {
  const ring = isSelected ? 'ring-2 ring-sky-400 shadow-sky-500/20' : '';
  if (node.kind === 'reverted' || node.status === 'deleted') {
    return {
      border: `border-rose-500/50 bg-[#1a0f14]/95 ${ring}`,
      badge: 'text-rose-400 bg-rose-500/15',
      icon: <AlertOctagon className="h-3.5 w-3.5 text-rose-400" />,
    };
  }
  if (node.kind === 'core') {
    return {
      border: `border-sky-500/50 bg-[#0d1924]/95 ${ring}`,
      badge: 'text-sky-400 bg-sky-500/15',
      icon: <Cpu className="h-3.5 w-3.5 text-sky-400" />,
    };
  }
  if (node.kind === 'storage') {
    return {
      border: `border-emerald-500/40 bg-[#0c1c16]/95 ${ring}`,
      badge: 'text-emerald-400 bg-emerald-500/15',
      icon: <Database className="h-3.5 w-3.5 text-emerald-400" />,
    };
  }
  return {
    border: `border-[var(--rc-border)] bg-[var(--rc-surface)]/95 ${ring}`,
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

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [nodeOffsets, setNodeOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    type: 'pan' | 'node';
    nodeId?: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const getNodePos = (node: ArchNode) => {
    const off = nodeOffsets[node.id];
    return {
      x: node.x + (off?.dx ?? 0),
      y: node.y + (off?.dy ?? 0),
    };
  };

  const nodePosMap = new Map(archNodes.map((n) => [n.id, getNodePos(n)]));
  const selectedNode = archNodes.find((n) => n.id === selectedNodeId) ?? null;

  const locDelta = metrics.totalLoc - genesisMilestone.metrics.totalLoc;
  const couplingDelta = metrics.couplingScore - genesisMilestone.metrics.couplingScore;

  const handleCanvasPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-node-card]')) return;
    dragState.current = {
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: ArchNode) => {
    e.stopPropagation();
    const off = nodeOffsets[node.id] ?? { dx: 0, dy: 0 };
    dragState.current = {
      type: 'node',
      nodeId: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: off.dx,
      origY: off.dy,
      moved: false,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const st = dragState.current;
    if (!st) return;
    const dxPx = e.clientX - st.startX;
    const dyPx = e.clientY - st.startY;
    if (Math.abs(dxPx) > 3 || Math.abs(dyPx) > 3) st.moved = true;

    if (st.type === 'pan') {
      setPan({ x: st.origX + dxPx, y: st.origY + dyPx });
    } else if (st.type === 'node' && st.nodeId && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const dxPct = (dxPx / (rect.width * zoom)) * 100;
      const dyPct = (dyPx / (rect.height * zoom)) * 100;
      setNodeOffsets((prev) => ({
        ...prev,
        [st.nodeId!]: {
          dx: st.origX + dxPct,
          dy: st.origY + dyPct,
        },
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent, clickedNode?: ArchNode) => {
    const st = dragState.current;
    dragState.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (clickedNode && st && !st.moved) {
      setSelectedNodeId((prev) => (prev === clickedNode.id ? null : clickedNode.id));
    }
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setNodeOffsets({});
    setSelectedNodeId(null);
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Architectural Telemetry Strip */}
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
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--rc-text)]">
              System Architecture Topology — {milestone.versionTag}
            </span>
            <span className="hidden items-center gap-1 font-mono text-[11px] text-[var(--rc-text-muted)] sm:inline-flex">
              <Move className="h-3 w-3" /> Drag nodes or canvas • Click node to inspect
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border border-[var(--rc-border)] bg-[var(--rc-bg)] p-0.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, +(z - 0.15).toFixed(2)))}
                title="Zoom out"
                className="rounded p-1 text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono text-[10px] text-[var(--rc-text-muted)]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                title="Zoom in"
                className="rounded p-1 text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={resetView}
                title="Reset layout"
                className="rounded p-1 text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => handlePointerUp(e)}
          className="relative h-[420px] w-full cursor-grab select-none overflow-hidden bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.06)_0%,transparent_70%)] active:cursor-grabbing"
        >
          {/* Dot grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(var(--rc-text-muted) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Pan + Zoom Layer */}
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="relative h-full w-full transition-transform duration-75 ease-out"
          >
            {/* Curved Bezier Edges */}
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
                const p1 = nodePosMap.get(edge.from);
                const p2 = nodePosMap.get(edge.to);
                if (!p1 || !p2) return null;

                const isSelf = edge.from === edge.to;
                const isRev = edge.style === 'reverted';
                const isDash = edge.style === 'dashed' || isRev;
                const isHighlighted =
                  !selectedNodeId ||
                  edge.from === selectedNodeId ||
                  edge.to === selectedNodeId;

                if (isSelf) {
                  return (
                    <path
                      key={`${edge.from}-${edge.to}-${idx}`}
                      d={`M ${p1.x} ${p1.y - 8} C ${p1.x - 8} ${p1.y - 22}, ${p1.x + 8} ${p1.y - 22}, ${p1.x} ${p1.y - 8}`}
                      fill="none"
                      stroke="#38bdf8"
                      strokeOpacity={isHighlighted ? 0.7 : 0.18}
                      strokeWidth="0.45"
                      strokeDasharray="1.5 1"
                    />
                  );
                }

                const cx = (p1.x + p2.x) / 2;
                return (
                  <path
                    key={`${edge.from}-${edge.to}-${idx}`}
                    d={`M ${p1.x} ${p1.y} C ${cx} ${p1.y}, ${cx} ${p2.y}, ${p2.x} ${p2.y}`}
                    fill="none"
                    stroke={isRev ? '#fb7185' : '#38bdf8'}
                    strokeOpacity={isHighlighted ? (isRev ? 0.8 : 0.55) : 0.15}
                    strokeWidth={isHighlighted ? '0.45' : '0.3'}
                    strokeDasharray={isDash ? '1.6 1.2' : undefined}
                    markerEnd={isRev ? 'url(#arrow-reverted)' : 'url(#arrow-solid)'}
                  />
                );
              })}
            </svg>

            {/* Crisp HTML Edge Label Pills (never stretched by SVG aspect ratio) */}
            {archEdges.map((edge, idx) => {
              if (!edge.label || edge.from === edge.to) return null;
              const p1 = nodePosMap.get(edge.from);
              const p2 = nodePosMap.get(edge.to);
              if (!p1 || !p2) return null;
              const mx = (p1.x + p2.x) / 2;
              const my = (p1.y + p2.y) / 2;
              const isHighlighted =
                !selectedNodeId ||
                edge.from === selectedNodeId ||
                edge.to === selectedNodeId;

              return (
                <div
                  key={`lbl-${edge.from}-${edge.to}-${idx}`}
                  style={{ left: `${mx}%`, top: `${my}%` }}
                  className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded border border-[var(--rc-border)] bg-[var(--rc-bg)]/90 px-1.5 py-0.5 font-mono text-[9px] text-[var(--rc-text-muted)] transition-opacity ${
                    isHighlighted ? 'opacity-100' : 'opacity-20'
                  }`}
                >
                  {edge.label}
                </div>
              );
            })}

            {/* Centered, Draggable Module Nodes */}
            {archNodes.map((node) => {
              const pos = getNodePos(node);
              const isSelected = selectedNodeId === node.id;
              const style = getNodeStyle(node, isSelected);

              return (
                <div
                  key={node.id}
                  data-node-card
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(e) => handlePointerUp(e, node)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className={`group w-40 rounded-lg border p-2.5 text-left shadow-xl backdrop-blur-md transition hover:border-sky-400/70 sm:w-44 ${style.border}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1.5 truncate font-mono text-[11px] font-semibold text-[var(--rc-text)]">
                        {style.icon}
                        <span className="truncate">{node.label}</span>
                      </span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 text-[var(--rc-text-muted)] opacity-50 transition group-hover:opacity-100" />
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
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Interactive Selected-Node Inspector Popover */}
          {selectedNode && (
            <div
              data-node-card
              className="absolute bottom-3 right-3 z-10 w-72 rounded-xl border border-sky-500/40 bg-[var(--rc-bg)]/95 p-3.5 shadow-2xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-xs font-semibold text-[var(--rc-text)]">
                  {selectedNode.label}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  className="font-mono text-[10px] text-[var(--rc-text-muted)] hover:text-[var(--rc-text)]"
                >
                  Close
                </button>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--rc-text-muted)]">
                {selectedNode.summary}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono text-[10px] text-[var(--rc-text-muted)]">
                  {selectedNode.filePath ?? milestone.defaultFilePath}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onInspectFile(selectedNode.filePath ?? milestone.defaultFilePath)
                  }
                  className="inline-flex items-center gap-1 rounded-md bg-sky-500 px-2.5 py-1 text-[11px] font-medium text-slate-950 transition hover:bg-sky-400"
                >
                  <span>Open Code</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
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
