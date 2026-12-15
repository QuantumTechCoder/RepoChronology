import type {
  ArchEdge,
  ArchNode,
  CommitRef,
  FileNode,
  Milestone,
  MilestoneKind,
  RepoStory,
} from '../types/chronology';
import { findFeaturedStory } from '../data/featuredStories';

export function parseRepoInput(input: string): { owner: string; name: string } | null {
  const cleaned = input
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');

  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  return { owner: parts[0], name: parts[1] };
}

function inferLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    json: 'json',
    md: 'markdown',
    css: 'css',
    html: 'html',
    py: 'python',
    rs: 'rust',
    go: 'go',
  };
  return map[ext] ?? 'clike';
}

function classifyCommit(message: string, index: number, total: number): MilestoneKind {
  const lower = message.toLowerCase();
  if (index === 0) return 'genesis';
  if (lower.includes('revert') || lower.includes('rollback')) return 'dead-end';
  if (lower.includes('refactor') || lower.includes('overhaul') || lower.includes('rewrite')) {
    return 'refactor';
  }
  if (index === total - 1 || lower.includes('release') || /v\d+\.\d+/.test(lower)) {
    return 'release';
  }
  return 'feature';
}

function buildArchitectureFromTree(
  treePaths: string[],
  changedFiles: Array<{ filename: string; status: string }>,
  repoName: string
): { nodes: ArchNode[]; edges: ArchEdge[]; moduleNames: string[] } {
  // Group paths into meaningful modules (e.g. src/core, packages/foo, or top-level dir)
  const moduleCounts = new Map<string, number>();
  const moduleChanged = new Map<string, 'added' | 'modified' | 'deleted' | 'unchanged'>();

  for (const path of treePaths) {
    const parts = path.split('/');
    const mod =
      parts.length >= 2 && (parts[0] === 'src' || parts[0] === 'packages' || parts[0] === 'lib')
        ? `${parts[0]}/${parts[1]}`
        : parts[0];
    moduleCounts.set(mod, (moduleCounts.get(mod) ?? 0) + 1);
  }

  for (const cf of changedFiles) {
    const parts = cf.filename.split('/');
    const mod =
      parts.length >= 2 && (parts[0] === 'src' || parts[0] === 'packages' || parts[0] === 'lib')
        ? `${parts[0]}/${parts[1]}`
        : parts[0];
    const st =
      cf.status === 'added'
        ? 'added'
        : cf.status === 'removed'
          ? 'deleted'
          : 'modified';
    if (!moduleChanged.has(mod)) moduleChanged.set(mod, st);
  }

  const topModules = Array.from(moduleCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name]) => name);

  const nodes: ArchNode[] = [
    {
      id: 'root',
      label: repoName,
      kind: 'entry',
      x: 16,
      y: 50,
      summary: `${treePaths.length} total files in snapshot`,
      status: 'unchanged',
    },
  ];

  const edges: ArchEdge[] = [];
  const count = topModules.length;

  topModules.forEach((mod, i) => {
    const y = count === 1 ? 50 : Math.round(18 + (i / (count - 1)) * 64);
    const x = i % 2 === 0 ? 52 : 82;
    const status = moduleChanged.get(mod) ?? 'unchanged';
    const fileCount = moduleCounts.get(mod) ?? 1;

    nodes.push({
      id: `mod-${i}`,
      label: mod,
      kind: status === 'deleted' ? 'reverted' : i === 0 ? 'core' : 'module',
      x,
      y,
      filePath: changedFiles.find((f) => f.filename.startsWith(mod))?.filename,
      loc: fileCount * 45,
      summary: `${fileCount} file(s) • ${status}`,
      status,
    });

    edges.push({
      from: 'root',
      to: `mod-${i}`,
      label: `${fileCount} files`,
      style: status === 'deleted' ? 'reverted' : status === 'added' ? 'dashed' : 'solid',
    });
  });

  return { nodes, edges, moduleNames: topModules };
}

function buildTreeFromFlatFiles(
  files: Array<{
    filename: string;
    status: string;
    additions: number;
    deletions: number;
    patch?: string;
    rawContent?: string;
  }>
): FileNode[] {
  const root: FileNode[] = [];

  for (const file of files.slice(0, 20)) {
    const parts = file.filename.split('/');
    let currentLevel = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const path = parts.slice(0, i + 1).join('/');
      const isFile = i === parts.length - 1;
      const mappedStatus =
        file.status === 'added'
          ? 'added'
          : file.status === 'removed'
            ? 'deleted'
            : file.status === 'modified'
              ? 'modified'
              : 'unchanged';

      let existing = currentLevel.find((n) => n.name === part);
      if (!existing) {
        if (isFile) {
          const patchLines = (file.patch ?? '').split('\n');
          const afterFromPatch = patchLines
            .filter((l) => !l.startsWith('-') && !l.startsWith('@@'))
            .map((l) => (l.startsWith('+') ? l.slice(1) : l))
            .join('\n');
          const beforeFromPatch = patchLines
            .filter((l) => !l.startsWith('+') && !l.startsWith('@@'))
            .map((l) => (l.startsWith('-') ? l.slice(1) : l))
            .join('\n');

          existing = {
            path,
            name: part,
            type: 'file',
            status: mappedStatus,
            language: inferLanguage(part),
            additions: file.additions,
            deletions: file.deletions,
            content:
              file.rawContent ||
              afterFromPatch ||
              `// Snapshot for ${file.filename} (+${file.additions} / -${file.deletions})`,
            previousContent: beforeFromPatch,
          };
        } else {
          existing = {
            path,
            name: part,
            type: 'dir',
            status: mappedStatus === 'unchanged' ? 'unchanged' : 'modified',
            children: [],
          };
        }
        currentLevel.push(existing);
      }
      if (!isFile && existing.children) {
        currentLevel = existing.children;
      }
    }
  }

  return root;
}

export async function loadRepoStory(input: string): Promise<RepoStory> {
  const featured = findFeaturedStory(input);
  if (featured) return featured;

  const parsed = parseRepoInput(input);
  if (!parsed) {
    throw new Error('Enter a valid GitHub repository URL or owner/repo.');
  }

  // Try Cloudflare Pages Function /api/chronology first
  try {
    const fnRes = await fetch(
      `/api/chronology?repo=${encodeURIComponent(`${parsed.owner}/${parsed.name}`)}`
    );
    if (fnRes.ok && (fnRes.headers.get('content-type') ?? '').includes('application/json')) {
      return (await fnRes.json()) as RepoStory;
    }
  } catch {
    // Fall through to direct GitHub API
  }

  const base = `https://api.github.com/repos/${parsed.owner}/${parsed.name}`;
  const [repoRes, headCommitsRes] = await Promise.all([
    fetch(base, { headers: { Accept: 'application/vnd.github+json' } }),
    fetch(`${base}/commits?per_page=1`, { headers: { Accept: 'application/vnd.github+json' } }),
  ]);

  if (!repoRes.ok) {
    if (repoRes.status === 404) {
      throw new Error(`Repository "${parsed.owner}/${parsed.name}" was not found or is private.`);
    }
    throw new Error(`GitHub API returned ${repoRes.status}. Try one of the Featured Stories.`);
  }

  const repoMeta = await repoRes.json();
  if (!headCommitsRes.ok) {
    throw new Error(`Unable to fetch commits (${headCommitsRes.status}).`);
  }

  const headCommits: any[] = await headCommitsRes.json();
  const linkHeader = headCommitsRes.headers.get('Link');
  const lastMatch = linkHeader?.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/i);
  const totalCommits = lastMatch ? Math.max(1, parseInt(lastMatch[1], 10)) : 1;

  let chronological: any[] = [];
  if (totalCommits <= 5) {
    const allRes = await fetch(`${base}/commits?per_page=${totalCommits}`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    const allData: any[] = allRes.ok ? await allRes.json() : headCommits;
    chronological = [...allData].reverse();
  } else {
    const targetPages = Array.from(
      new Set([
        totalCommits,
        Math.max(2, Math.round(totalCommits * 0.75)),
        Math.max(2, Math.round(totalCommits * 0.5)),
        Math.max(2, Math.round(totalCommits * 0.25)),
        1,
      ])
    );
    const pageResults = await Promise.all(
      targetPages.map(async (page) => {
        if (page === 1) return headCommits[0];
        const r = await fetch(`${base}/commits?per_page=1&page=${page}`, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!r.ok) return null;
        const arr: any[] = await r.json();
        return arr[0] ?? null;
      })
    );
    chronological = pageResults.filter(Boolean);
  }

  const milestones: Milestone[] = [];

  for (let mIdx = 0; mIdx < chronological.length; mIdx++) {
    const rc = chronological[mIdx];
    const sha: string = rc.sha;

    let detailFiles: any[] = [];
    let stats = { additions: 24, deletions: 4 };
    let treePaths: string[] = [];

    try {
      const [detailRes, treeRes] = await Promise.all([
        fetch(`${base}/commits/${sha}`, { headers: { Accept: 'application/vnd.github+json' } }),
        fetch(`${base}/git/trees/${sha}?recursive=1`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
      ]);

      if (detailRes.ok) {
        const detail = await detailRes.json();
        detailFiles = detail.files ?? [];
        stats = detail.stats ?? stats;
      }
      if (treeRes.ok) {
        const treeData = await treeRes.json();
        treePaths = (treeData.tree ?? [])
          .filter((t: any) => t.type === 'blob')
          .map((t: any) => t.path as string);
      }
    } catch {
      // continue with partial metadata
    }

    // Fetch full raw content for the primary changed file so Snapshot view has real source
    if (detailFiles[0]?.filename) {
      try {
        const rawUrl = `https://raw.githubusercontent.com/${parsed.owner}/${parsed.name}/${sha}/${detailFiles[0].filename}`;
        const rawRes = await fetch(rawUrl);
        if (rawRes.ok) {
          detailFiles[0].rawContent = await rawRes.text();
        }
      } catch {
        // ignore raw fetch errors
      }
    }

    const commitRef: CommitRef = {
      sha,
      shortSha: sha.slice(0, 7),
      message: rc.commit?.message ?? 'Update repository',
      author: rc.commit?.author?.name ?? rc.author?.login ?? 'contributor',
      date: rc.commit?.author?.date ?? new Date().toISOString(),
      additions: stats.additions ?? 0,
      deletions: stats.deletions ?? 0,
    };

    const kind = classifyCommit(commitRef.message, mIdx, chronological.length);
    const arch = buildArchitectureFromTree(
      treePaths.length > 0 ? treePaths : detailFiles.map((f) => f.filename),
      detailFiles,
      parsed.name
    );

    const leadLine = commitRef.message.split('\n')[0].trim();
    const addedFiles = detailFiles.filter((f) => f.status === 'added').map((f) => f.filename);
    const modifiedFiles = detailFiles.filter((f) => f.status === 'modified').map((f) => f.filename);

    const decisions: string[] = [];
    if (addedFiles.length > 0) {
      decisions.push(`Introduced ${addedFiles.length} new file(s), led by ${addedFiles[0]}.`);
    }
    if (modifiedFiles.length > 0) {
      decisions.push(`Refined ${modifiedFiles.length} existing module(s), including ${modifiedFiles[0]}.`);
    }
    if (arch.moduleNames.length > 0) {
      decisions.push(`Active subsystems at this checkpoint: ${arch.moduleNames.slice(0, 4).join(', ')}.`);
    }

    const files = buildTreeFromFlatFiles(detailFiles);
    const firstFile = detailFiles[0]?.filename ?? 'README.md';

    milestones.push({
      id: `gh-${sha.slice(0, 7)}`,
      index: mIdx,
      versionTag:
        mIdx === 0 ? 'Commit #1' : mIdx === chronological.length - 1 ? 'Latest' : `Era ${mIdx + 1}`,
      title: leadLine.slice(0, 64),
      kind,
      summary: `Architectural snapshot at ${commitRef.shortSha} spanning ${arch.moduleNames.length} module(s) and ${treePaths.length || detailFiles.length} files.`,
      problemStatement: `Commit by ${commitRef.author}: "${leadLine}"`,
      architecturalDecisions:
        decisions.length > 0 ? decisions : [`Updated ${detailFiles.length} file(s).`],
      deadEndReason:
        kind === 'dead-end'
          ? `Commit ${commitRef.shortSha} reverted or rolled back a previous change.`
          : undefined,
      dateRange: new Date(commitRef.date).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      commits: [commitRef],
      primaryCommit: commitRef,
      files,
      defaultFilePath: firstFile,
      sparklineWeight: Math.min(100, Math.max(24, (commitRef.additions + commitRef.deletions) % 100)),
      archNodes: arch.nodes,
      archEdges: arch.edges,
      metrics: {
        modulesCount: arch.moduleNames.length || 1,
        totalLoc: Math.max(40, (treePaths.length || detailFiles.length) * 42),
        couplingScore: Math.max(18, 72 - mIdx * 9),
        perfLabel: 'Files in Tree',
        perfValue: `${treePaths.length || detailFiles.length} files`,
      },
      spotlights: detailFiles[0]
        ? [
            {
              id: `sp-gh-${sha.slice(0, 7)}`,
              filePath: firstFile,
              startLine: 1,
              endLine: 12,
              title: `Primary Change: ${firstFile}`,
              explanation: `+${detailFiles[0].additions ?? 0} additions / -${detailFiles[0].deletions ?? 0} deletions in ${commitRef.shortSha}.`,
            },
          ]
        : [],
      inlineAnnotations: [],
      preview: {
        title: `${repoMeta.name} @ ${commitRef.shortSha}`,
        subtitle: `${arch.moduleNames.length} modules • ${treePaths.length || detailFiles.length} files`,
        mode: 'repo-architecture',
        data: {
          sha: commitRef.shortSha,
          author: commitRef.author,
          filesChanged: detailFiles.length,
          totalTreeFiles: treePaths.length || detailFiles.length,
          additions: commitRef.additions,
          deletions: commitRef.deletions,
          modules: arch.moduleNames,
        },
      },
    });
  }

  return {
    id: `gh-${repoMeta.full_name}`,
    owner: parsed.owner,
    name: parsed.name,
    fullName: repoMeta.full_name,
    description: repoMeta.description ?? 'Public GitHub repository architectural timeline.',
    stars: repoMeta.stargazers_count ?? 0,
    language: repoMeta.language ?? 'Code',
    source: 'github-live',
    defaultBranch: repoMeta.default_branch ?? 'main',
    totalCommits,
    milestones,
    generatedAt: new Date().toISOString(),
  };
}
