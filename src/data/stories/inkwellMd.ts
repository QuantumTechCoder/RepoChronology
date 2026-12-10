import type { RepoStory } from '../../types/chronology';

export const inkwellMdStory: RepoStory = {
  id: 'featured-inkwell-md',
  owner: 'chronology-demos',
  name: 'inkwell-md',
  fullName: 'chronology-demos/inkwell-md',
  description:
    'A local-first Markdown editor evolving from a naive regex textarea into an incremental Block AST with IndexedDB CRDT sync.',
  stars: 3190,
  language: 'TypeScript',
  source: 'featured',
  defaultBranch: 'main',
  totalCommits: 37,
  generatedAt: '2026-12-10T10:00:00Z',
  milestones: [
    {
      id: 'im-m1',
      index: 0,
      versionTag: 'Commit #1',
      title: 'v0.1: Regex Markdown-to-HTML Prototype',
      kind: 'genesis',
      summary:
        'First commit wiring a split-pane textarea to a regex Markdown parser with localStorage autosave.',
      problemStatement:
        'Build a zero-dependency writing surface that renders headings, bold, and code blocks as you type.',
      architecturalDecisions: [
        'Use a pure string-to-HTML regex pipeline for the initial 24-hour prototype.',
        'Persist raw markdown string in `localStorage` on every keystroke.',
      ],
      dateRange: 'Feb 01, 2026',
      sparklineWeight: 28,
      defaultFilePath: 'src/parser/regexParser.ts',
      metrics: {
        modulesCount: 2,
        totalLoc: 54,
        couplingScore: 72,
        perfLabel: '10k-Word Parse',
        perfValue: '42.0ms (Lag)',
      },
      archNodes: [
        {
          id: 'editor',
          label: 'Textarea Input',
          kind: 'entry',
          x: 18,
          y: 50,
          summary: 'Captures raw keystrokes',
          status: 'added',
        },
        {
          id: 'regex',
          label: 'regexParser.ts',
          kind: 'core',
          x: 52,
          y: 35,
          filePath: 'src/parser/regexParser.ts',
          loc: 10,
          summary: 'Global regex pass over full document on every keystroke',
          status: 'added',
        },
        {
          id: 'ls',
          label: 'localStorage (5MB)',
          kind: 'storage',
          x: 84,
          y: 62,
          summary: 'Synchronous JSON string write',
          status: 'added',
        },
      ],
      archEdges: [
        { from: 'editor', to: 'regex', label: 'full doc string', style: 'solid' },
        { from: 'editor', to: 'ls', label: 'sync write', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-im-1',
          filePath: 'src/parser/regexParser.ts',
          startLine: 1,
          endLine: 9,
          title: 'Full-Document Regex Pass',
          explanation:
            'Re-runs 6 global regexes on the entire document for every single character typed.',
        },
      ],
      primaryCommit: {
        sha: 'c10288f109a3b442d1e882a1004c7129f8a10b11',
        shortSha: 'c10288f',
        message: 'feat: initial split-pane markdown editor with regex parser',
        author: 'sora-takahashi',
        date: '2026-02-01T08:30:00Z',
        additions: 54,
        deletions: 0,
      },
      commits: [
        {
          sha: 'c10288f109a3b442d1e882a1004c7129f8a10b11',
          shortSha: 'c10288f',
          message: 'feat: initial split-pane markdown editor with regex parser',
          author: 'sora-takahashi',
          date: '2026-02-01T08:30:00Z',
          additions: 54,
          deletions: 0,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-im-1',
          milestoneId: 'im-m1',
          filePath: 'src/parser/regexParser.ts',
          lineNumber: 6,
          author: 'Sora Takahashi',
          tag: 'bugfix',
          createdAt: '2026-02-01T09:00:00Z',
          markdown:
            'Regex replacement on the whole document breaks nested fenced code blocks and re-renders the entire DOM on every keystroke.',
        },
      ],
      preview: {
        title: 'Split-Pane Regex Preview',
        subtitle: 'localStorage (5MB cap) • Full innerHTML replace',
        mode: 'markdown-editor',
        data: {
          storage: 'localStorage',
          syncLatencyMs: 42.0,
          astBlocks: 1,
          markdown: '# Inkwell v0.1\n\nSimple **regex** prototype.',
          renderedHtml: '<h1>Inkwell v0.1</h1><p>Simple <strong>regex</strong> prototype.</p>',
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
              path: 'src/parser',
              name: 'parser',
              type: 'dir',
              status: 'added',
              children: [
                {
                  path: 'src/parser/regexParser.ts',
                  name: 'regexParser.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 10,
                  deletions: 0,
                  previousContent: '',
                  content: `export function parseMarkdown(raw: string): string {
  return raw
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\\*\\*(.*?)\\*\\*/gim, '<strong>$1</strong>')
    .replace(/\\\`(.*?)\\\`/gim, '<code>$1</code>')
    .replace(/\\n/gim, '<br />');
}`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'im-m2',
      index: 1,
      versionTag: 'v0.2.0',
      title: 'Refactor: Incremental Block AST & Cache',
      kind: 'refactor',
      summary:
        'Replaced global regex passes with a block-level tokenizer and content-hashed block cache for 60fps typing on 10,000-word docs.',
      problemStatement:
        'Documents over 2,000 words lagged noticeably because every keystroke re-parsed unchanged paragraphs.',
      architecturalDecisions: [
        'Split document on blank lines into independent BlockTokens.',
        'Memoize rendered HTML per block using a Map cache keyed on raw block text.',
      ],
      dateRange: 'Feb 12, 2026',
      sparklineWeight: 72,
      defaultFilePath: 'src/parser/blockAst.ts',
      metrics: {
        modulesCount: 3,
        totalLoc: 112,
        couplingScore: 38,
        perfLabel: '10k-Word Parse',
        perfValue: '0.4ms (105x faster)',
      },
      archNodes: [
        {
          id: 'editor',
          label: 'Textarea Input',
          kind: 'entry',
          x: 16,
          y: 50,
          summary: 'Splits paragraphs on blank lines',
          status: 'unchanged',
        },
        {
          id: 'cache',
          label: 'blockCache (Map)',
          kind: 'module',
          x: 48,
          y: 28,
          filePath: 'src/parser/blockAst.ts',
          summary: '98% cache hit rate on unchanged paragraphs',
          status: 'added',
        },
        {
          id: 'ast',
          label: 'blockAst.ts',
          kind: 'core',
          x: 52,
          y: 72,
          filePath: 'src/parser/blockAst.ts',
          loc: 32,
          summary: 'Only tokenizes dirty blocks',
          status: 'added',
        },
        {
          id: 'preview',
          label: 'DOM Block Patch',
          kind: 'storage',
          x: 84,
          y: 50,
          summary: 'Patches only mutated block nodes',
          status: 'modified',
        },
      ],
      archEdges: [
        { from: 'editor', to: 'cache', label: 'lookup chunk', style: 'solid' },
        { from: 'cache', to: 'ast', label: 'miss only', style: 'dashed' },
        { from: 'cache', to: 'preview', label: 'cache hit', style: 'solid' },
        { from: 'ast', to: 'preview', label: 'renderBlock()', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-im-2',
          filePath: 'src/parser/blockAst.ts',
          startLine: 10,
          endLine: 15,
          title: 'O(1) Block Memoization',
          explanation:
            'Only the edited paragraph misses `blockCache`, cutting parse latency from 42ms to 0.4ms.',
        },
      ],
      primaryCommit: {
        sha: 'd28910e4a11c9028f7b310a9c002e714b88d1a02',
        shortSha: 'd28910e',
        message: 'refactor(parser): incremental block AST with memoization',
        author: 'sora-takahashi',
        date: '2026-02-12T15:12:00Z',
        additions: 32,
        deletions: 10,
        prNumber: 8,
      },
      commits: [
        {
          sha: 'd28910e4a11c9028f7b310a9c002e714b88d1a02',
          shortSha: 'd28910e',
          message: 'refactor(parser): incremental block AST with memoization',
          author: 'sora-takahashi',
          date: '2026-02-12T15:12:00Z',
          additions: 32,
          deletions: 10,
          prNumber: 8,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-im-2',
          milestoneId: 'im-m2',
          filePath: 'src/parser/blockAst.ts',
          lineNumber: 14,
          author: 'Sora Takahashi',
          tag: 'architecture',
          createdAt: '2026-02-12T15:30:00Z',
          markdown:
            'Only the **edited paragraph** misses the `blockCache`. Parse time dropped from 42ms to **0.4ms**.',
        },
      ],
      preview: {
        title: 'Incremental Block AST',
        subtitle: '98% cache hit rate • 0.4ms parse time',
        mode: 'markdown-editor',
        data: {
          storage: 'localStorage',
          syncLatencyMs: 0.4,
          astBlocks: 14,
          markdown: '# Inkwell v0.2\n\n- Incremental AST\n- Block Cache',
          renderedHtml: '<h1>Inkwell v0.2</h1><ul><li>Incremental AST</li><li>Block Cache</li></ul>',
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
              path: 'src/parser',
              name: 'parser',
              type: 'dir',
              status: 'modified',
              children: [
                {
                  path: 'src/parser/blockAst.ts',
                  name: 'blockAst.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 32,
                  deletions: 0,
                  previousContent: '',
                  content: `export interface AstBlock {
  id: string;
  kind: 'heading' | 'code' | 'paragraph';
  raw: string;
  html: string;
}

const blockCache = new Map<string, AstBlock>();

export function parseBlocks(markdown: string): AstBlock[] {
  const chunks = markdown.split(/\\n\\n+/);
  return chunks.map((raw, idx) => {
    const cached = blockCache.get(raw);
    if (cached) return cached;

    const kind = raw.startsWith('#') ? 'heading' : raw.startsWith('\`\`\`') ? 'code' : 'paragraph';
    const block: AstBlock = {
      id: \`blk-\${idx}\`,
      kind,
      raw,
      html: renderBlock(raw, kind),
    };
    blockCache.set(raw, block);
    return block;
  });
}

function renderBlock(raw: string, kind: AstBlock['kind']): string {
  if (kind === 'heading') return \`<h2>\${raw.replace(/^#+\\s*/, '')}</h2>\`;
  if (kind === 'code') return \`<pre><code>\${raw.replace(/\`\`\`/g, '')}</code></pre>\`;
  return \`<p>\${raw}</p>\`;
}`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'im-m3',
      index: 2,
      versionTag: 'v1.0.0',
      title: 'Release: IndexedDB Store & CRDT LWW-Map',
      kind: 'release',
      summary:
        'Shipped v1.0.0 with persistent IndexedDB document storage and Last-Write-Wins CRDT conflict resolution across browser tabs.',
      problemStatement:
        'localStorage caps at 5MB and multi-tab edits silently overwrote each other.',
      architecturalDecisions: [
        'Store each note as a Lamport-timestamped LWW-Map in IndexedDB.',
        'Broadcast delta ops across tabs via `BroadcastChannel` for instant multi-tab sync.',
      ],
      dateRange: 'Mar 08, 2026',
      sparklineWeight: 92,
      defaultFilePath: 'src/storage/crdtStore.ts',
      metrics: {
        modulesCount: 4,
        totalLoc: 168,
        couplingScore: 24,
        perfLabel: 'Multi-Tab Sync',
        perfValue: '1.2ms (CRDT)',
      },
      archNodes: [
        {
          id: 'editor',
          label: 'Editor + AST',
          kind: 'entry',
          x: 16,
          y: 50,
          filePath: 'src/parser/blockAst.ts',
          summary: 'Incremental block pipeline',
          status: 'unchanged',
        },
        {
          id: 'crdt',
          label: 'crdtStore.ts (LWW)',
          kind: 'core',
          x: 50,
          y: 32,
          filePath: 'src/storage/crdtStore.ts',
          loc: 11,
          summary: 'Deterministic Lamport timestamp + peerId tie-breaker',
          status: 'added',
        },
        {
          id: 'bc',
          label: 'BroadcastChannel',
          kind: 'module',
          x: 50,
          y: 72,
          summary: 'Zero-server cross-tab delta sync',
          status: 'added',
        },
        {
          id: 'idb',
          label: 'IndexedDB',
          kind: 'storage',
          x: 84,
          y: 50,
          summary: 'Async persistent local-first storage',
          status: 'added',
        },
      ],
      archEdges: [
        { from: 'editor', to: 'crdt', label: 'LWWEntry', style: 'solid' },
        { from: 'crdt', to: 'bc', label: 'delta op', style: 'dashed' },
        { from: 'crdt', to: 'idb', label: 'persist', style: 'solid' },
      ],
      spotlights: [
        {
          id: 'sp-im-3',
          filePath: 'src/storage/crdtStore.ts',
          startLine: 7,
          endLine: 11,
          title: 'Strong Eventual Consistency',
          explanation:
            'Deterministic `peerId` tie-breaking ensures all tabs converge to the exact same state.',
        },
      ],
      primaryCommit: {
        sha: 'f44b8219c0018a72d44e109b8821f33a90c11e04',
        shortSha: 'f44b821',
        message: 'release: v1.0.0 IndexedDB + LWW-Map CRDT local-first engine',
        author: 'sora-takahashi',
        date: '2026-03-08T12:00:00Z',
        additions: 11,
        deletions: 0,
        prNumber: 28,
      },
      commits: [
        {
          sha: 'f44b8219c0018a72d44e109b8821f33a90c11e04',
          shortSha: 'f44b821',
          message: 'release: v1.0.0 IndexedDB + LWW-Map CRDT local-first engine',
          author: 'sora-takahashi',
          date: '2026-03-08T12:00:00Z',
          additions: 11,
          deletions: 0,
          prNumber: 28,
        },
      ],
      inlineAnnotations: [
        {
          id: 'note-im-4',
          milestoneId: 'im-m3',
          filePath: 'src/storage/crdtStore.ts',
          lineNumber: 10,
          author: 'Sora Takahashi',
          tag: 'architecture',
          createdAt: '2026-03-08T12:10:00Z',
          markdown:
            'Deterministic tie-breaking with `peerId` guarantees **strong eventual consistency** across all open tabs.',
        },
      ],
      preview: {
        title: 'v1.0.0 Local-First Engine',
        subtitle: 'IndexedDB + LWW-Map CRDT • Multi-tab BroadcastChannel',
        mode: 'markdown-editor',
        data: {
          storage: 'IndexedDB + CRDT',
          syncLatencyMs: 1.2,
          astBlocks: 42,
          markdown: '# Inkwell v1.0\n\nOffline-first **CRDT** notes synced across tabs.',
          renderedHtml:
            '<h1>Inkwell v1.0</h1><p>Offline-first <strong>CRDT</strong> notes synced across tabs.</p>',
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
              path: 'src/storage',
              name: 'storage',
              type: 'dir',
              status: 'added',
              children: [
                {
                  path: 'src/storage/crdtStore.ts',
                  name: 'crdtStore.ts',
                  type: 'file',
                  status: 'added',
                  language: 'typescript',
                  additions: 11,
                  deletions: 0,
                  previousContent: '',
                  content: `export interface LWWEntry<T> {
  value: T;
  timestamp: number;
  peerId: string;
}

export function mergeLWW<T>(local: LWWEntry<T>, remote: LWWEntry<T>): LWWEntry<T> {
  if (remote.timestamp > local.timestamp) return remote;
  if (remote.timestamp < local.timestamp) return local;
  return remote.peerId > local.peerId ? remote : local;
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
