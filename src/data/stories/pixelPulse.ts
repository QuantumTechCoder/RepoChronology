import type { RepoStory } from '../../types/chronology';

export const pixelPulseStory: RepoStory = {
  id: 'featured-pixelpulse-2d',
  owner: 'chronology-demos',
  name: 'pixelpulse-2d',
  fullName: 'chronology-demos/pixelpulse-2d',
  description:
    'A 2D HTML5 Canvas game engine progressing from a fixed-timestep loop to an Entity-Component-System and spatial hash collision grid.',
  stars: 5640,
  language: 'TypeScript',
  source: 'featured',
  defaultBranch: 'main',
  totalCommits: 51,
  generatedAt: '2026-12-10T10:00:00Z',
  milestones: [
    {
      id: 'pp-m1',
      index: 0,
      versionTag: 'Commit #1',
      title: 'v0.1: Fixed-Timestep Canvas Loop',
      kind: 'genesis',
      summary:
        'Initial commit establishing a deterministic 60Hz accumulator loop on HTML5 Canvas.',
      problemStatement:
        'Variable frame rates (60Hz vs 144Hz monitors) caused physics to run 2.4x faster on high-refresh displays.',
      architecturalDecisions: [
        'Use a fixed-timestep accumulator (`dt = 1/60`) decoupled from `requestAnimationFrame`.',
      ],
      dateRange: 'Jan 10, 2026',
      sparklineWeight: 35,
      defaultFilePath: 'src/engine/loop.ts',
      metrics: {
        modulesCount: 2,
        totalLoc: 44,
        couplingScore: 65,
        perfLabel: 'Entity Cap',
        perfValue: '12 @ 60fps',
      },
      archNodes: [
        {
          id: 'raf',
          label: 'requestAnimationFrame',
          kind: 'entry',
          x: 18,
          y: 50,
          summary: 'Browser vsync clock',
          status: 'added',
        },
        {
          id: 'loop',
          label: 'loop.ts (60Hz)',
          kind: 'core',
          x: 52,
          y: 50,
          filePath: 'src/engine/loop.ts',
          loc: 21,
          summary: 'Fixed dt=1/60 accumulator with 0.25s spiral-of-death clamp',
          status: 'added',
        },
        {
          id: 'canvas',
          label: 'Canvas 2D',
          kind: 'storage',
          x: 84,
          y: 50,
          summary: 'Immediate-mode draw calls',
          status: 'added',
        },
      ],
      archEdges: [
        { from: 'raf', to: 'loop', label: 'frameTime', style: 'solid' },
        { from: 'loop', to: 'canvas', label: 'render()', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-pp-1',
          filePath: 'src/engine/loop.ts',
          startLine: 8,
          endLine: 15,
          title: 'Spiral-of-Death Clamp',
          explanation:
            'Clamps `frameTime` to 0.25s so tab-switching never causes an infinite catch-up physics loop.',
        },
      ],
      primaryCommit: {
        sha: 'e1204a9b88c31209f44d118a77e2019c33b40111',
        shortSha: 'e1204a9',
        message: 'feat: initial fixed-timestep 60Hz game loop',
        author: 'devon-brooks',
        date: '2026-01-10T11:00:00Z',
        additions: 21,
        deletions: 0,
      },
      commits: [
        {
          sha: 'e1204a9b88c31209f44d118a77e2019c33b40111',
          shortSha: 'e1204a9',
          message: 'feat: initial fixed-timestep 60Hz game loop',
          author: 'devon-brooks',
          date: '2026-01-10T11:00:00Z',
          additions: 21,
          deletions: 0,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-pp-1',
          milestoneId: 'pp-m1',
          filePath: 'src/engine/loop.ts',
          lineNumber: 9,
          author: 'Devon Brooks',
          tag: 'architecture',
          createdAt: '2026-01-10T11:15:00Z',
          markdown:
            'Clamping `frameTime` to `0.25s` prevents the "spiral of death" when the user switches browser tabs.',
        },
      ],
      preview: {
        title: '60Hz Fixed-Timestep Loop',
        subtitle: '12 entities • Naive O(n²) loop',
        mode: 'game-canvas',
        data: {
          fps: 60,
          entities: 12,
          collisionChecks: 144,
          architecture: 'OOP GameObject[]',
        },
      },
      files: [
        {
          path: 'src',
          name: 'src',
          type: 'dir',
          status: 'added',
          children: [
            {
              path: 'src/engine',
              name: 'engine',
              type: 'dir',
              status: 'added',
              children: [
                {
                  path: 'src/engine/loop.ts',
                  name: 'loop.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 21,
                  deletions: 0,
                  previousContent: '',
                  content: `const FIXED_DT = 1 / 60;

export function startLoop(update: (dt: number) => void, render: () => void) {
  let lastTime = performance.now();
  let accumulator = 0;

  function tick(now: number) {
    const frameTime = Math.min((now - lastTime) / 1000, 0.25);
    lastTime = now;
    accumulator += frameTime;

    while (accumulator >= FIXED_DT) {
      update(FIXED_DT);
      accumulator -= FIXED_DT;
    }
    render();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'pp-m2',
      index: 1,
      versionTag: 'v0.3.0',
      title: 'Refactor: Entity-Component-System (ECS)',
      kind: 'refactor',
      summary:
        'Migrated deep OOP inheritance (Player -> Actor -> Entity) to a data-oriented Entity-Component-System.',
      problemStatement:
        'Adding a "Flying Explosive Barrel" required duplicating code across rigid class hierarchies.',
      architecturalDecisions: [
        'Entities are plain integer IDs.',
        'Components are pure data structs stored in typed Maps for linear iteration.',
      ],
      dateRange: 'Jan 27, 2026',
      sparklineWeight: 84,
      defaultFilePath: 'src/ecs/world.ts',
      metrics: {
        modulesCount: 3,
        totalLoc: 118,
        couplingScore: 34,
        perfLabel: 'Entity Cap',
        perfValue: '450 @ 60fps',
      },
      archNodes: [
        {
          id: 'loop',
          label: 'loop.ts (60Hz)',
          kind: 'entry',
          x: 16,
          y: 50,
          filePath: 'src/engine/loop.ts',
          summary: 'Ticks ECS World at 60Hz',
          status: 'unchanged',
        },
        {
          id: 'world',
          label: 'world.ts (ECS)',
          kind: 'core',
          x: 50,
          y: 50,
          filePath: 'src/ecs/world.ts',
          loc: 22,
          summary: 'Linearly iterates Velocity & Position component stores',
          status: 'added',
        },
        {
          id: 'stores',
          label: 'Component Maps',
          kind: 'storage',
          x: 84,
          y: 50,
          summary: 'Data-oriented Position & Velocity tables',
          status: 'added',
        },
      ],
      archEdges: [
        { from: 'loop', to: 'world', label: 'stepPhysics(dt)', style: 'solid' },
        { from: 'world', to: 'stores', label: 'linear scan', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-pp-2',
          filePath: 'src/ecs/world.ts',
          startLine: 12,
          endLine: 21,
          title: 'Composition Over Inheritance',
          explanation:
            'Any entity ID can gain physics simply by inserting entries into `positions` and `velocities`.',
        },
      ],
      primaryCommit: {
        sha: 'b7129c01e44d2290a817c33f9012e88a41b02912',
        shortSha: 'b7129c0',
        message: 'refactor(ecs): replace OOP entity hierarchy with ECS World',
        author: 'devon-brooks',
        date: '2026-01-27T16:40:00Z',
        additions: 22,
        deletions: 0,
        prNumber: 14,
      },
      commits: [
        {
          sha: 'b7129c01e44d2290a817c33f9012e88a41b02912',
          shortSha: 'b7129c0',
          message: 'refactor(ecs): replace OOP entity hierarchy with ECS World',
          author: 'devon-brooks',
          date: '2026-01-27T16:40:00Z',
          additions: 22,
          deletions: 0,
          prNumber: 14,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-pp-2',
          milestoneId: 'pp-m2',
          filePath: 'src/ecs/world.ts',
          lineNumber: 14,
          author: 'Devon Brooks',
          tag: 'architecture',
          createdAt: '2026-01-27T17:00:00Z',
          markdown:
            'Composition over inheritance: any entity can now gain physics or rendering simply by attaching `Position` + `Velocity` stores.',
        },
      ],
      preview: {
        title: 'ECS World Architecture',
        subtitle: '450 entities • Data-oriented component stores',
        mode: 'game-canvas',
        data: {
          fps: 60,
          entities: 450,
          collisionChecks: 202500,
          architecture: 'ECS Component Stores',
        },
      },
      files: [
        {
          path: 'src',
          name: 'src',
          type: 'dir',
          status: 'modified',
          children: [
            {
              path: 'src/ecs',
              name: 'ecs',
              type: 'dir',
              status: 'added',
              children: [
                {
                  path: 'src/ecs/world.ts',
                  name: 'world.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 22,
                  deletions: 0,
                  previousContent: '',
                  content: `export type EntityId = number;

export class World {
  private nextId = 1;
  public positions = new Map<EntityId, { x: number; y: number }>();
  public velocities = new Map<EntityId, { vx: number; vy: number }>();

  createEntity(): EntityId {
    return this.nextId++;
  }

  stepPhysics(dt: number) {
    for (const [id, vel] of this.velocities) {
      const pos = this.positions.get(id);
      if (pos) {
        pos.x += vel.vx * dt;
        pos.y += vel.vy * dt;
      }
    }
  }
}`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'pp-m3',
      index: 2,
      versionTag: 'v1.0.0',
      title: 'Release: Spatial Hash Broadphase Collisions',
      kind: 'release',
      summary:
        'Replaced O(n²) pairwise collision checks with a 2D spatial hash grid, scaling from 450 to 5,000+ active entities at 60fps.',
      problemStatement:
        'At 1,000 entities, pairwise AABB checks hit 1,000,000 comparisons per tick and tanked frame rate.',
      architecturalDecisions: [
        'Partition world space into 64x64px spatial hash buckets.',
        'Bitwise-pack `(cx << 16) ^ cy` to avoid string key allocations inside the 60Hz loop.',
      ],
      dateRange: 'Feb 20, 2026',
      sparklineWeight: 96,
      defaultFilePath: 'src/physics/spatialHash.ts',
      metrics: {
        modulesCount: 4,
        totalLoc: 174,
        couplingScore: 22,
        perfLabel: 'Entity Cap',
        perfValue: '5,000+ @ 60fps',
      },
      archNodes: [
        {
          id: 'loop',
          label: 'loop.ts (60Hz)',
          kind: 'entry',
          x: 14,
          y: 50,
          filePath: 'src/engine/loop.ts',
          summary: '60Hz fixed-timestep driver',
          status: 'unchanged',
        },
        {
          id: 'world',
          label: 'world.ts (ECS)',
          kind: 'module',
          x: 44,
          y: 32,
          filePath: 'src/ecs/world.ts',
          summary: 'Updates entity positions',
          status: 'unchanged',
        },
        {
          id: 'spatial',
          label: 'spatialHash.ts',
          kind: 'core',
          x: 52,
          y: 72,
          filePath: 'src/physics/spatialHash.ts',
          loc: 22,
          summary: '64px cell grid with zero-alloc integer hashing',
          status: 'added',
        },
        {
          id: 'canvas',
          label: 'Canvas 2D',
          kind: 'storage',
          x: 86,
          y: 50,
          summary: 'Renders 5,000+ entities at 60fps',
          status: 'unchanged',
        },
      ],
      archEdges: [
        { from: 'loop', to: 'world', label: 'stepPhysics', style: 'solid' },
        { from: 'world', to: 'spatial', label: 'insert(id,x,y)', style: 'solid' },
        { from: 'spatial', to: 'canvas', label: 'broadphase pairs', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-pp-3',
          filePath: 'src/physics/spatialHash.ts',
          startLine: 9,
          endLine: 11,
          title: 'Zero-Allocation Bitwise Cell Hash',
          explanation:
            '`(cx << 16) ^ cy` packs 2D grid coordinates into a single integer key with zero GC pressure.',
        },
      ],
      primaryCommit: {
        sha: 'f8831d00a21c9004e552b18c7710a33e99f10c88',
        shortSha: 'f8831d0',
        message: 'release: v1.0.0 spatial hash broadphase (5000+ entities @ 60fps)',
        author: 'devon-brooks',
        date: '2026-02-20T13:30:00Z',
        additions: 22,
        deletions: 0,
        prNumber: 31,
      },
      commits: [
        {
          sha: 'f8831d00a21c9004e552b18c7710a33e99f10c88',
          shortSha: 'f8831d0',
          message: 'release: v1.0.0 spatial hash broadphase (5000+ entities @ 60fps)',
          author: 'devon-brooks',
          date: '2026-02-20T13:30:00Z',
          additions: 22,
          deletions: 0,
          prNumber: 31,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-pp-3',
          milestoneId: 'pp-m3',
          filePath: 'src/physics/spatialHash.ts',
          lineNumber: 10,
          author: 'Devon Brooks',
          tag: 'architecture',
          createdAt: '2026-02-20T13:45:00Z',
          markdown:
            'Bitwise packing `(cx << 16) ^ cy` avoids string allocation on every cell lookup inside the hot 60Hz loop.',
        },
      ],
      preview: {
        title: 'v1.0.0 Spatial Hash Grid',
        subtitle: '5,000 entities • 99.1% fewer collision checks',
        mode: 'game-canvas',
        data: {
          fps: 60,
          entities: 5000,
          collisionChecks: 14200,
          architecture: 'ECS + Spatial Hash',
        },
      },
      files: [
        {
          path: 'src',
          name: 'src',
          type: 'dir',
          status: 'modified',
          children: [
            {
              path: 'src/physics',
              name: 'physics',
              type: 'dir',
              status: 'added',
              children: [
                {
                  path: 'src/physics/spatialHash.ts',
                  name: 'spatialHash.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 22,
                  deletions: 0,
                  previousContent: '',
                  content: `export class SpatialHashGrid {
  private cells = new Map<number, number[]>();
  constructor(private cellSize = 64) {}

  clear() {
    this.cells.clear();
  }

  private hash(cx: number, cy: number): number {
    return (cx << 16) ^ cy;
  }

  insert(entityId: number, x: number, y: number) {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    const key = this.hash(cx, cy);
    const bucket = this.cells.get(key);
    if (bucket) bucket.push(entityId);
    else this.cells.set(key, [entityId]);
  }
}`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
