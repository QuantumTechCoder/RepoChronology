import type { RepoStory } from '../../types/chronology';

export const picoReactStory: RepoStory = {
  id: 'featured-pico-react',
  owner: 'chronology-demos',
  name: 'pico-react',
  fullName: 'chronology-demos/pico-react',
  description:
    'A 280-line educational React-like UI runtime evolving from naive recursive DOM rendering to Fiber reconciliation, a reverted Proxy experiment, hooks, and microtask batching.',
  stars: 4280,
  language: 'TypeScript',
  source: 'featured',
  defaultBranch: 'main',
  totalCommits: 42,
  generatedAt: '2026-12-10T10:00:00Z',
  milestones: [
    {
      id: 'pr-m1',
      index: 0,
      versionTag: 'Commit #1',
      title: 'v0.1: Recursive Virtual DOM Prototype',
      kind: 'genesis',
      summary:
        'Initial commit establishing createElement() and a synchronous recursive render() that mounts Virtual DOM nodes directly onto document.',
      problemStatement:
        'Build a minimal declarative UI primitive without JSX compiler overhead or complex scheduling. How small can a working Virtual DOM be?',
      architecturalDecisions: [
        'Represent elements as plain { type, props: { children } } objects.',
        'Normalize primitive text children into TEXT_ELEMENT nodes for uniform traversal.',
        'Use synchronous recursion for mounting so the first prototype stays under 45 lines.',
      ],
      dateRange: 'Jan 04, 2026',
      sparklineWeight: 32,
      defaultFilePath: 'src/core/render.ts',
      metrics: {
        modulesCount: 3,
        totalLoc: 68,
        couplingScore: 78,
        perfLabel: '500-Node Render',
        perfValue: '28.4ms (Blocking)',
      },
      archNodes: [
        {
          id: 'index',
          label: 'src/index.ts',
          kind: 'entry',
          x: 20,
          y: 50,
          filePath: 'src/index.ts',
          loc: 4,
          summary: 'Public Pico.createElement & Pico.render entrypoint',
          status: 'added',
        },
        {
          id: 'vnode',
          label: 'createElement.ts',
          kind: 'core',
          x: 52,
          y: 28,
          filePath: 'src/core/createElement.ts',
          loc: 28,
          summary: 'Builds immutable VNode descriptors and TEXT_ELEMENT leaves',
          status: 'added',
        },
        {
          id: 'render',
          label: 'render.ts (Recursive)',
          kind: 'core',
          x: 52,
          y: 72,
          filePath: 'src/core/render.ts',
          loc: 20,
          summary: 'Synchronous recursive DOM mount (blocks main thread on deep trees)',
          status: 'added',
        },
        {
          id: 'dom',
          label: 'Browser DOM',
          kind: 'storage',
          x: 84,
          y: 50,
          summary: 'Direct document.createElement & appendChild mutations',
          status: 'unchanged',
        },
      ],
      archEdges: [
        { from: 'index', to: 'vnode', label: 'exports', style: 'solid' },
        { from: 'index', to: 'render', label: 'exports', style: 'solid' },
        { from: 'vnode', to: 'render', label: 'VNode tree', style: 'solid' },
        { from: 'render', to: 'dom', label: 'sync append', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-pr-1',
          filePath: 'src/core/render.ts',
          startLine: 15,
          endLine: 18,
          title: 'The Blocking Bottleneck',
          explanation:
            'Recursive `render(child, dom)` cannot pause once started. On 500+ nodes, this single loop drops frames.',
        },
      ],
      primaryCommit: {
        sha: 'a10f92c1d84e9021b7a1c3f8492e10a44d81b201',
        shortSha: 'a10f92c',
        message: 'feat: initial createElement and recursive DOM renderer',
        author: 'elena-vance',
        date: '2026-01-04T09:15:00Z',
        additions: 68,
        deletions: 0,
      },
      commits: [
        {
          sha: 'a10f92c1d84e9021b7a1c3f8492e10a44d81b201',
          shortSha: 'a10f92c',
          message: 'feat: initial createElement and recursive DOM renderer',
          author: 'elena-vance',
          date: '2026-01-04T09:15:00Z',
          additions: 68,
          deletions: 0,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-pr-1',
          milestoneId: 'pr-m1',
          filePath: 'src/core/render.ts',
          lineNumber: 16,
          author: 'Elena Vance',
          tag: 'architecture',
          createdAt: '2026-01-04T10:00:00Z',
          markdown:
            'Recursive `render()` is simple, but once started it **cannot be interrupted**. This single design choice forces the Fiber rewrite in v0.2.',
        },
      ],
      preview: {
        title: 'Synchronous Mount Tree',
        subtitle: 'Blocking recursion • Main thread locked for 28.4ms',
        mode: 'react-tree',
        data: {
          scheduler: 'Recursive (Blocking)',
          frameBudgetMs: 16.6,
          renderTimeMs: 28.4,
          droppedFrames: 2,
          nodes: [
            { id: 'root', label: '<App />', status: 'mounted', depth: 0 },
            { id: 'hdr', label: '<Header title="Pico" />', status: 'mounted', depth: 1 },
            { id: 'lst', label: '<List count={500} />', status: 'blocking', depth: 1 },
          ],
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
              path: 'src/core',
              name: 'core',
              type: 'dir',
              status: 'added',
              children: [
                {
                  path: 'src/core/createElement.ts',
                  name: 'createElement.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 24,
                  deletions: 0,
                  previousContent: '',
                  content: `export interface VNode {
  type: string | Function;
  props: Record<string, any> & { children: VNode[] };
}

export function createElement(
  type: string | Function,
  props: Record<string, any> | null,
  ...children: any[]
): VNode {
  return {
    type,
    props: {
      ...props,
      children: children.flat().map((child) =>
        typeof child === 'object' ? child : createTextElement(child)
      ),
    },
  };
}

function createTextElement(text: string | number): VNode {
  return {
    type: 'TEXT_ELEMENT',
    props: { nodeValue: String(text), children: [] },
  };
}`,
                },
                {
                  path: 'src/core/render.ts',
                  name: 'render.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 20,
                  deletions: 0,
                  previousContent: '',
                  content: `import { VNode } from './createElement';

export function render(element: VNode, container: HTMLElement | Text): void {
  const dom =
    element.type === 'TEXT_ELEMENT'
      ? document.createTextNode('')
      : document.createElement(element.type as string);

  Object.keys(element.props)
    .filter((key) => key !== 'children')
    .forEach((name) => {
      (dom as any)[name] = element.props[name];
    });

  // Synchronous recursion blocks the main thread on deep trees
  element.props.children.forEach((child) => render(child, dom));
  container.appendChild(dom);
}`,
                },
              ],
            },
            {
              path: 'src/index.ts',
              name: 'index.ts',
              type: 'file',
              status: 'added',
              language: 'typescript',
              additions: 4,
              deletions: 0,
              previousContent: '',
              content: `import { createElement } from './core/createElement';
import { render } from './core/render';

export const Pico = { createElement, render };`,
            },
          ],
        },
      ],
    },
    {
      id: 'pr-m2',
      index: 1,
      versionTag: 'v0.2.0',
      title: 'Refactor: Fiber Linked-List & Work Loop',
      kind: 'refactor',
      summary:
        'Replaced recursive DOM mounting with a resumable Fiber tree and requestIdleCallback work loop so rendering yields to browser input.',
      problemStatement:
        'Mounting 500+ list items froze typing in input fields because the recursive call stack could not pause mid-tree.',
      architecturalDecisions: [
        'Turn each VNode into a Fiber with parent, child, and sibling pointers.',
        'Split rendering into two phases: interruptible Render phase + atomic Commit phase.',
        'Defer DOM mutations until wipRoot finishes so users never see half-rendered UI.',
      ],
      dateRange: 'Jan 18, 2026',
      sparklineWeight: 78,
      defaultFilePath: 'src/core/fiber.ts',
      metrics: {
        modulesCount: 4,
        totalLoc: 138,
        couplingScore: 44,
        perfLabel: 'Frame Slice',
        perfValue: '4.2ms (60fps)',
      },
      archNodes: [
        {
          id: 'index',
          label: 'src/index.ts',
          kind: 'entry',
          x: 14,
          y: 50,
          filePath: 'src/index.ts',
          loc: 4,
          summary: 'Public entrypoint',
          status: 'unchanged',
        },
        {
          id: 'render',
          label: 'render.ts (Scheduler)',
          kind: 'module',
          x: 38,
          y: 30,
          filePath: 'src/core/render.ts',
          loc: 14,
          summary: 'Schedules wipRoot into the Fiber queue instead of mutating DOM',
          status: 'modified',
        },
        {
          id: 'fiber',
          label: 'fiber.ts (WorkLoop)',
          kind: 'core',
          x: 64,
          y: 50,
          filePath: 'src/core/fiber.ts',
          loc: 52,
          summary: 'Linked-list traversal with requestIdleCallback time-slicing',
          status: 'added',
        },
        {
          id: 'dom',
          label: 'Atomic Commit -> DOM',
          kind: 'storage',
          x: 88,
          y: 50,
          summary: 'Commits finished Fiber tree in one atomic pass',
          status: 'modified',
        },
      ],
      archEdges: [
        { from: 'index', to: 'render', label: 'render()', style: 'solid' },
        { from: 'render', to: 'fiber', label: 'scheduleRoot', style: 'solid' },
        { from: 'fiber', to: 'fiber', label: 'yields <1ms', style: 'dashed' },
        { from: 'fiber', to: 'dom', label: 'commitRoot()', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-pr-2',
          filePath: 'src/core/fiber.ts',
          startLine: 18,
          endLine: 27,
          title: 'Time-Slicing Work Loop',
          explanation:
            'Checks `deadline.timeRemaining() < 1` after each unit of work, yielding control back to the browser between frames.',
        },
      ],
      primaryCommit: {
        sha: 'b42e18d7a109c33f184a2b7190c42e819a21f309',
        shortSha: 'b42e18d',
        message: 'refactor(core): introduce Fiber linked-list and idle workLoop',
        author: 'elena-vance',
        date: '2026-01-18T14:40:00Z',
        additions: 94,
        deletions: 22,
        prNumber: 12,
      },
      commits: [
        {
          sha: 'b42e18d7a109c33f184a2b7190c42e819a21f309',
          shortSha: 'b42e18d',
          message: 'refactor(core): introduce Fiber linked-list and idle workLoop',
          author: 'elena-vance',
          date: '2026-01-18T14:40:00Z',
          additions: 94,
          deletions: 22,
          prNumber: 12,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-pr-2',
          milestoneId: 'pr-m2',
          filePath: 'src/core/fiber.ts',
          lineNumber: 22,
          author: 'Elena Vance',
          tag: 'tradeoff',
          createdAt: '2026-01-18T15:10:00Z',
          markdown:
            'Yielding whenever `deadline.timeRemaining() < 1` keeps animations at **60fps**, at the cost of extra pointer bookkeeping per node.',
        },
      ],
      preview: {
        title: 'Interruptible Fiber WorkLoop',
        subtitle: 'Time-sliced • 1ms yield budget',
        mode: 'react-tree',
        data: {
          scheduler: 'Fiber (Time-Sliced)',
          frameBudgetMs: 16.6,
          renderTimeMs: 4.2,
          droppedFrames: 0,
          nodes: [
            { id: 'root', label: 'wipRoot (Fiber)', status: 'committed', depth: 0 },
            { id: 'hdr', label: 'child -> <Header />', status: 'committed', depth: 1 },
            { id: 'lst', label: 'sibling -> <List />', status: 'yielded', depth: 1 },
          ],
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
              path: 'src/core',
              name: 'core',
              type: 'dir',
              status: 'modified',
              children: [
                {
                  path: 'src/core/fiber.ts',
                  name: 'fiber.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 52,
                  deletions: 0,
                  previousContent: '',
                  content: `import { VNode } from './createElement';

export interface Fiber extends VNode {
  dom: HTMLElement | Text | null;
  parent?: Fiber;
  child?: Fiber;
  sibling?: Fiber;
  alternate?: Fiber | null;
}

let nextUnitOfWork: Fiber | null = null;
let wipRoot: Fiber | null = null;

export function scheduleRoot(root: Fiber) {
  wipRoot = root;
  nextUnitOfWork = root;
}

export function workLoop(deadline: IdleDeadline) {
  let shouldYield = false;
  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }

  if (!nextUnitOfWork && wipRoot) {
    commitRoot(wipRoot);
    wipRoot = null;
  }
  requestIdleCallback(workLoop);
}

function performUnitOfWork(fiber: Fiber): Fiber | null {
  if (!fiber.dom && typeof fiber.type === 'string') {
    fiber.dom = document.createElement(fiber.type);
  }
  if (fiber.child) return fiber.child;
  let next: Fiber | undefined = fiber;
  while (next) {
    if (next.sibling) return next.sibling;
    next = next.parent;
  }
  return null;
}

function commitRoot(fiber: Fiber) {
  if (fiber.dom && fiber.parent?.dom) {
    fiber.parent.dom.appendChild(fiber.dom);
  }
  if (fiber.child) commitRoot(fiber.child);
  if (fiber.sibling) commitRoot(fiber.sibling);
}`,
                },
                {
                  path: 'src/core/render.ts',
                  name: 'render.ts',
                  type: 'file',
                  status: 'modified',
                  language: 'typescript',
                  additions: 11,
                  deletions: 16,
                  previousContent: `import { VNode } from './createElement';

export function render(element: VNode, container: HTMLElement | Text): void {
  const dom =
    element.type === 'TEXT_ELEMENT'
      ? document.createTextNode('')
      : document.createElement(element.type as string);

  Object.keys(element.props)
    .filter((key) => key !== 'children')
    .forEach((name) => {
      (dom as any)[name] = element.props[name];
    });

  // Synchronous recursion blocks the main thread on deep trees
  element.props.children.forEach((child) => render(child, dom));
  container.appendChild(dom);
}`,
                  content: `import { VNode } from './createElement';
import { scheduleRoot, workLoop } from './fiber';

requestIdleCallback(workLoop);

export function render(element: VNode, container: HTMLElement): void {
  scheduleRoot({
    type: 'ROOT',
    dom: container,
    props: { children: [element] },
  });
}`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'pr-m3',
      index: 2,
      versionTag: 'Dead End',
      title: 'Dead End: Reverted Proxy Fine-Grained Signals',
      kind: 'dead-end',
      summary:
        'Experimental branch attempted to bypass Fiber diffing with ES6 Proxy signals, but broke component purity and tore async UI states.',
      problemStatement:
        'Could we skip Virtual DOM diffing altogether by wrapping component state in reactive Proxies?',
      architecturalDecisions: [
        'Wrapped props and state in nested Proxy traps to mutate DOM text nodes directly.',
        'Reverted after array `.map()` triggered 1,000+ micro-subscriptions and torn UI.',
      ],
      deadEndReason:
        'PR #19 was reverted after 4 days: Proxy mutations bypassed the Commit phase, causing torn UI states during async updates.',
      dateRange: 'Feb 02, 2026',
      sparklineWeight: 54,
      defaultFilePath: 'src/experimental/proxySignals.ts',
      metrics: {
        modulesCount: 5,
        totalLoc: 150,
        couplingScore: 86,
        perfLabel: 'Torn Renders',
        perfValue: 'Reverted (PR #19)',
      },
      archNodes: [
        {
          id: 'render',
          label: 'render.ts',
          kind: 'entry',
          x: 18,
          y: 50,
          filePath: 'src/core/render.ts',
          summary: 'Mainline scheduler',
          status: 'unchanged',
        },
        {
          id: 'fiber',
          label: 'fiber.ts',
          kind: 'core',
          x: 52,
          y: 28,
          filePath: 'src/core/fiber.ts',
          summary: 'Intact Fiber scheduler',
          status: 'unchanged',
        },
        {
          id: 'proxy',
          label: 'proxySignals.ts (REVERTED)',
          kind: 'reverted',
          x: 52,
          y: 74,
          filePath: 'src/experimental/proxySignals.ts',
          summary: 'Direct Proxy trap bypassed commitRoot() batching',
          status: 'deleted',
        },
        {
          id: 'dom',
          label: 'Browser DOM',
          kind: 'storage',
          x: 84,
          y: 50,
          summary: 'Experienced torn partial updates',
          status: 'unchanged',
        },
      ],
      archEdges: [
        { from: 'render', to: 'fiber', label: 'kept', style: 'solid' },
        { from: 'render', to: 'proxy', label: 'exp/proxy-signals', style: 'reverted' },
        { from: 'proxy', to: 'dom', label: 'bypassed commit!', style: 'reverted' },
        { from: 'fiber', to: 'dom', label: 'commitRoot()', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-pr-3',
          filePath: 'src/experimental/proxySignals.ts',
          startLine: 1,
          endLine: 3,
          title: 'Why PR #19 Was Reverted',
          explanation:
            'Mutating DOM nodes inside `Proxy.set` bypassed the atomic Commit phase and broke deterministic rendering.',
        },
      ],
      primaryCommit: {
        sha: 'd91c04a2b7e11f903c4421a8e56011d8a3f90c11',
        shortSha: 'd91c04a',
        message: 'revert: remove experimental Proxy signal tracker (#19)',
        author: 'marcus-chen',
        date: '2026-02-02T18:22:00Z',
        additions: 2,
        deletions: 9,
        prNumber: 19,
        branch: 'exp/proxy-signals',
      },
      commits: [
        {
          sha: 'd91c04a2b7e11f903c4421a8e56011d8a3f90c11',
          shortSha: 'd91c04a',
          message: 'revert: remove experimental Proxy signal tracker (#19)',
          author: 'marcus-chen',
          date: '2026-02-02T18:22:00Z',
          additions: 2,
          deletions: 9,
          prNumber: 19,
          branch: 'exp/proxy-signals',
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-pr-3',
          milestoneId: 'pr-m3',
          filePath: 'src/experimental/proxySignals.ts',
          lineNumber: 1,
          author: 'Marcus Chen',
          tag: 'dead-end',
          createdAt: '2026-02-02T18:30:00Z',
          markdown:
            'Mutating DOM directly inside `Proxy.set` tore the UI whenever two signals updated in the same tick. **Reverted** in favor of explicit `useState` batching.',
        },
      ],
      preview: {
        title: 'Reverted: Proxy Signal Graph',
        subtitle: 'Torn UI state detected during async batching',
        mode: 'react-tree',
        data: {
          scheduler: 'Proxy Traps (Reverted)',
          frameBudgetMs: 16.6,
          renderTimeMs: 19.8,
          droppedFrames: 1,
          nodes: [
            { id: 'sig', label: 'Proxy(state)', status: 'reverted', depth: 0 },
            { id: 'dom1', label: 'TextNode #1 (Updated)', status: 'committed', depth: 1 },
            { id: 'dom2', label: 'TextNode #2 (Stale!)', status: 'blocking', depth: 1 },
          ],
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
              path: 'src/experimental',
              name: 'experimental',
              type: 'dir',
              status: 'deleted',
              children: [
                {
                  path: 'src/experimental/proxySignals.ts',
                  name: 'proxySignals.ts',
                  type: 'file',
                  status: 'deleted',
                  language: 'typescript',
                  additions: 2,
                  deletions: 9,
                  previousContent: `export function createReactive<T extends object>(target: T, onMutate: () => void): T {
  return new Proxy(target, {
    set(obj, prop, value) {
      const ok = Reflect.set(obj, prop, value);
      // Direct mutation bypassed commitRoot() batching
      onMutate();
      return ok;
    },
  });
}`,
                  content: `// REVERTED in PR #19 — kept in history for architectural reference.
// See Fiber hooks in v0.4.0 for batched state updates.`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'pr-m4',
      index: 3,
      versionTag: 'v1.0.0',
      title: 'Release: Fiber Hooks & Microtask Batching',
      kind: 'release',
      summary:
        'Shipped v1.0.0 combining double-buffered useState hook queues with automatic queueMicrotask batching for zero wasted renders.',
      problemStatement:
        'Calling setState() three times inside one click handler triggered three separate Fiber root schedules.',
      architecturalDecisions: [
        'Store a `hooks` array on `wipFiber` and index into `alternate.hooks[hookIndex]`.',
        'Coalesce multiple setState calls in a single `queueMicrotask` flush.',
      ],
      dateRange: 'Mar 01, 2026',
      sparklineWeight: 95,
      defaultFilePath: 'src/core/batch.ts',
      metrics: {
        modulesCount: 5,
        totalLoc: 196,
        couplingScore: 28,
        perfLabel: 'Batched Render',
        perfValue: '1.8ms (0 drops)',
      },
      archNodes: [
        {
          id: 'index',
          label: 'src/index.ts',
          kind: 'entry',
          x: 12,
          y: 50,
          filePath: 'src/index.ts',
          summary: 'Exports Pico.render & useState',
          status: 'unchanged',
        },
        {
          id: 'hooks',
          label: 'hooks.ts (useState)',
          kind: 'module',
          x: 38,
          y: 28,
          filePath: 'src/core/hooks.ts',
          loc: 28,
          summary: 'Double-buffered hook queue per Fiber alternate',
          status: 'added',
        },
        {
          id: 'batch',
          label: 'batch.ts (Microtask)',
          kind: 'core',
          x: 38,
          y: 72,
          filePath: 'src/core/batch.ts',
          loc: 17,
          summary: 'Coalesces synchronous setState calls via queueMicrotask',
          status: 'added',
        },
        {
          id: 'fiber',
          label: 'fiber.ts (WorkLoop)',
          kind: 'core',
          x: 68,
          y: 50,
          filePath: 'src/core/fiber.ts',
          summary: 'Time-sliced reconciliation',
          status: 'unchanged',
        },
        {
          id: 'dom',
          label: 'Browser DOM',
          kind: 'storage',
          x: 90,
          y: 50,
          summary: 'Single atomic commit per event tick',
          status: 'unchanged',
        },
      ],
      archEdges: [
        { from: 'index', to: 'hooks', label: 'useState()', style: 'solid' },
        { from: 'hooks', to: 'batch', label: 'enqueueFlush', style: 'solid' },
        { from: 'batch', to: 'fiber', label: '1x scheduleRoot', style: 'solid' },
        { from: 'fiber', to: 'dom', label: 'atomic commit', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-pr-4',
          filePath: 'src/core/batch.ts',
          startLine: 4,
          endLine: 16,
          title: 'Microtask Coalescing',
          explanation:
            'Guards with `isFlushScheduled` so 100 synchronous `setState` calls collapse into one Fiber pass.',
        },
      ],
      primaryCommit: {
        sha: 'f901c22e8a71b04c92d810a22e9b31c0018f5500',
        shortSha: 'f901c22',
        message: 'release: v1.0.0 Fiber hooks & microtask batching',
        author: 'elena-vance',
        date: '2026-03-01T16:00:00Z',
        additions: 45,
        deletions: 0,
        prNumber: 35,
      },
      commits: [
        {
          sha: 'f901c22e8a71b04c92d810a22e9b31c0018f5500',
          shortSha: 'f901c22',
          message: 'release: v1.0.0 Fiber hooks & microtask batching',
          author: 'elena-vance',
          date: '2026-03-01T16:00:00Z',
          additions: 45,
          deletions: 0,
          prNumber: 35,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-pr-5',
          milestoneId: 'pr-m4',
          filePath: 'src/core/batch.ts',
          lineNumber: 7,
          author: 'Elena Vance',
          tag: 'architecture',
          createdAt: '2026-03-01T16:15:00Z',
          markdown:
            '`queueMicrotask` batches all synchronous `setState` calls in an event handler into **one** Fiber render pass.',
        },
      ],
      preview: {
        title: 'v1.0.0 Production Runtime',
        subtitle: 'Batched microtasks • 0 dropped frames',
        mode: 'react-tree',
        data: {
          scheduler: 'Microtask Batched Fiber',
          frameBudgetMs: 16.6,
          renderTimeMs: 1.8,
          droppedFrames: 0,
          nodes: [
            { id: 'root', label: '<App /> (v1.0.0)', status: 'committed', depth: 0 },
            { id: 'batch', label: 'queueMicrotask(flush)', status: 'committed', depth: 1 },
            { id: 'hooks', label: 'useState[0] -> Batched', status: 'committed', depth: 1 },
          ],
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
              path: 'src/core',
              name: 'core',
              type: 'dir',
              status: 'modified',
              children: [
                {
                  path: 'src/core/batch.ts',
                  name: 'batch.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 17,
                  deletions: 0,
                  previousContent: '',
                  content: `let isFlushScheduled = false;
const pendingFlush = new Set<() => void>();

export function enqueueFlush(fn: () => void): void {
  pendingFlush.add(fn);
  if (!isFlushScheduled) {
    isFlushScheduled = true;
    queueMicrotask(() => {
      isFlushScheduled = false;
      const tasks = Array.from(pendingFlush);
      pendingFlush.clear();
      tasks.forEach((task) => task());
    });
  }
}`,
                },
                {
                  path: 'src/core/hooks.ts',
                  name: 'hooks.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 28,
                  deletions: 0,
                  previousContent: '',
                  content: `export interface Hook<T> {
  state: T;
  queue: Array<(prev: T) => T>;
}

let hookIndex = 0;
let wipFiber: { alternate?: { hooks?: Hook<any>[] }; hooks: Hook<any>[] } | null = null;

export function useState<T>(initial: T): [T, (action: (prev: T) => T) => void] {
  const oldHook = wipFiber?.alternate?.hooks?.[hookIndex] as Hook<T> | undefined;
  const hook: Hook<T> = {
    state: oldHook ? oldHook.state : initial,
    queue: [],
  };

  const actions = oldHook ? oldHook.queue : [];
  actions.forEach((action) => {
    hook.state = action(hook.state);
  });

  const setState = (action: (prev: T) => T) => {
    hook.queue.push(action);
  };

  wipFiber?.hooks.push(hook);
  hookIndex++;
  return [hook.state, setState];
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
