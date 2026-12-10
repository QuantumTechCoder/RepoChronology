import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Cpu, FileText, Gamepad2, GitCommit, Network } from 'lucide-react';
import type { Milestone } from '../types/chronology';

interface LiveCheckpointPreviewProps {
  milestone: Milestone;
}

export const LiveCheckpointPreview: React.FC<LiveCheckpointPreviewProps> = ({ milestone }) => {
  const { preview } = milestone;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [counter, setCounter] = useState(0);
  const [liveMd, setLiveMd] = useState(
    String(preview.data.markdown ?? '# Inkwell\n\nType **markdown** here.')
  );
  const [spatialEnabled, setSpatialEnabled] = useState(
    String(preview.data.architecture ?? '').includes('Spatial Hash')
  );

  // Interactive Markdown AST block tokenizer
  const mdBlocks = useMemo(() => {
    if (preview.mode !== 'markdown-editor') return [];
    return liveMd.split(/\n\n+/).map((raw, i) => ({
      id: i,
      kind: raw.startsWith('#') ? 'heading' : raw.startsWith('```') ? 'code' : 'paragraph',
      raw,
    }));
  }, [liveMd, preview.mode]);

  // Interactive 2D canvas simulation for game-canvas preview mode
  useEffect(() => {
    if (preview.mode !== 'game-canvas') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const entityCount = Math.min(90, Number(preview.data.entities ?? 12));
    const particles = Array.from({ length: entityCount }, (_, i) => ({
      x: (i * 37) % canvas.width,
      y: (i * 53) % canvas.height,
      vx: ((i % 5) - 2) * 1.1 || 0.8,
      vy: ((i % 4) - 1.5) * 1.1 || -0.7,
    }));

    let rafId = 0;
    const render = () => {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (spatialEnabled) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 48) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 4 || p.x > canvas.width - 4) p.vx *= -1;
        if (p.y < 4 || p.y > canvas.height - 4) p.vy *= -1;

        ctx.fillStyle = spatialEnabled ? '#38bdf8' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [preview, spatialEnabled]);

  const entityCountNum = Number(preview.data.entities ?? 12);
  const liveCollisionChecks = spatialEnabled
    ? Math.round(entityCountNum * 2.8)
    : entityCountNum * entityCountNum;

  return (
    <div className="p-5 sm:p-6">
      <div className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rc-border)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              {preview.mode === 'react-tree' && <Cpu className="h-4 w-4 text-sky-400" />}
              {preview.mode === 'markdown-editor' && <FileText className="h-4 w-4 text-sky-400" />}
              {preview.mode === 'game-canvas' && <Gamepad2 className="h-4 w-4 text-sky-400" />}
              {preview.mode === 'repo-architecture' && <Network className="h-4 w-4 text-sky-400" />}
              <h3 className="text-sm font-semibold text-[var(--rc-text)]">{preview.title}</h3>
            </div>
            <p className="mt-1 font-mono text-xs text-[var(--rc-text-muted)]">{preview.subtitle}</p>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-400">
            Interactive Checkpoint Sandbox
          </span>
        </div>

        {preview.mode === 'react-tree' && (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                Runtime Telemetry
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
                  <div className="text-[11px] text-[var(--rc-text-muted)]">Scheduler</div>
                  <div className="mt-1 font-mono text-xs font-semibold text-[var(--rc-text)]">
                    {String(preview.data.scheduler)}
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
                  <div className="text-[11px] text-[var(--rc-text-muted)]">Render Cost</div>
                  <div className="mt-1 font-mono text-xs font-semibold text-sky-400">
                    {String(preview.data.renderTimeMs)}ms / {String(preview.data.frameBudgetMs)}ms
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--rc-text)]">Test State Dispatch</span>
                  <button
                    type="button"
                    onClick={() => setCounter((c) => c + 1)}
                    className="rounded border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 font-mono text-xs text-sky-400 transition hover:bg-sky-500/25"
                  >
                    setState(c =&gt; c + 1) : {counter}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                Virtual DOM / Fiber Graph
              </div>
              {(
                (preview.data.nodes as Array<{
                  id: string;
                  label: string;
                  status: string;
                  depth: number;
                }>) ?? []
              ).map((node) => (
                <div
                  key={node.id}
                  style={{ marginLeft: `${node.depth * 18}px` }}
                  className="flex items-center justify-between rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 py-2 font-mono text-xs"
                >
                  <span className="text-[var(--rc-text)]">{node.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      node.status === 'blocking' || node.status === 'reverted'
                        ? 'bg-rose-500/15 text-rose-400'
                        : node.status === 'yielded'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                    }`}
                  >
                    {node.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {preview.mode === 'markdown-editor' && (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                <span>Live Editable Input</span>
                <span>{mdBlocks.length} AST blocks</span>
              </div>
              <textarea
                rows={5}
                value={liveMd}
                onChange={(e) => setLiveMd(e.target.value)}
                className="w-full resize-none bg-transparent font-mono text-xs text-[var(--rc-text)] outline-none"
              />
            </div>
            <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--rc-text-muted)]">
                <span>Tokenized Blocks</span>
                <span className="text-sky-400">{String(preview.data.syncLatencyMs)}ms</span>
              </div>
              <div className="space-y-1.5">
                {mdBlocks.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded border border-[var(--rc-border)] bg-[var(--rc-surface)] px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate text-[var(--rc-text)]">{b.raw}</span>
                    <span className="ml-2 shrink-0 rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-400">
                      {b.kind}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {preview.mode === 'game-canvas' && (
          <div className="mt-5 grid gap-5 md:grid-cols-12">
            <div className="md:col-span-7">
              <canvas
                ref={canvasRef}
                width={480}
                height={220}
                className="w-full rounded-lg border border-[var(--rc-border)] bg-[#09090b]"
              />
            </div>
            <div className="space-y-2.5 md:col-span-5">
              <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--rc-text)]">Spatial Hash Grid</span>
                  <button
                    type="button"
                    onClick={() => setSpatialEnabled((s) => !s)}
                    className={`rounded px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                      spatialEnabled
                        ? 'bg-sky-500/20 text-sky-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {spatialEnabled ? 'ON (O(n))' : 'OFF (O(n²))'}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
                  <div className="text-[11px] text-[var(--rc-text-muted)]">Entities</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[var(--rc-text)]">
                    {entityCountNum.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3">
                  <div className="text-[11px] text-[var(--rc-text-muted)]">Checks / Tick</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-emerald-400">
                    {liveCollisionChecks.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {preview.mode === 'repo-architecture' && (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--rc-text-muted)]">
                  <GitCommit className="h-3.5 w-3.5 text-sky-400" />
                  <span>Checkpoint SHA</span>
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-[var(--rc-text)]">
                  {String(preview.data.sha)}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3.5">
                <div className="text-[11px] text-[var(--rc-text-muted)]">Tree Size</div>
                <div className="mt-1 font-mono text-sm font-semibold text-[var(--rc-text)]">
                  {String(preview.data.totalTreeFiles)} files
                </div>
              </div>
              <div className="rounded-lg border border-[var(--rc-border)] bg-[var(--rc-bg)] p-3.5">
                <div className="text-[11px] text-[var(--rc-text-muted)]">Commit Delta</div>
                <div className="mt-1 font-mono text-sm font-semibold">
                  <span className="text-emerald-400">+{String(preview.data.additions)}</span>{' '}
                  <span className="text-rose-400">-{String(preview.data.deletions)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
