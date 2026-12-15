/**
 * Cloudflare Pages Function: /api/chronology
 * Fetches true chronological checkpoints from Commit #1 (using GitHub Link rel="last" pagination)
 * to the latest commit, builds nested Snapshot File Explorer trees, and synthesizes Architecture Graphs.
 */

interface Env {
  GITHUB_TOKEN?: string;
}

function parseLastPage(linkHeader: string | null): number {
  if (!linkHeader) return 1;
  const match = linkHeader.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/i);
  return match ? Math.max(1, parseInt(match[1], 10)) : 1;
}

function buildNestedTree(
  files: Array<{
    filename: string;
    status: string;
    additions: number;
    deletions: number;
    patch?: string;
  }>
) {
  const root: any[] = [];

  for (const file of files.slice(0, 18)) {
    const parts = file.filename.split('/');
    let level = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const path = parts.slice(0, i + 1).join('/');
      const isFile = i === parts.length - 1;
      const mappedStatus =
        file.status === 'removed'
          ? 'deleted'
          : file.status === 'added'
            ? 'added'
            : file.status === 'modified'
              ? 'modified'
              : 'unchanged';

      let existing = level.find((n: any) => n.name === part);
      if (!existing) {
        if (isFile) {
          const patchLines = (file.patch ?? '').split('\n');
          const afterFromPatch = patchLines
            .filter((l: string) => !l.startsWith('-') && !l.startsWith('@@'))
            .map((l: string) => (l.startsWith('+') ? l.slice(1) : l))
            .join('\n');
          const beforeFromPatch = patchLines
            .filter((l: string) => !l.startsWith('+') && !l.startsWith('@@'))
            .map((l: string) => (l.startsWith('-') ? l.slice(1) : l))
            .join('\n');

          existing = {
            path,
            name: part,
            type: 'file',
            status: mappedStatus,
            language: part.split('.').pop()?.toLowerCase() ?? 'typescript',
            additions: file.additions ?? 0,
            deletions: file.deletions ?? 0,
            content: afterFromPatch || `// ${file.filename}`,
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
        level.push(existing);
      }
      if (!isFile && existing.children) {
        level = existing.children;
      }
    }
  }
  return root;
}

export const onRequestGet = async (context: { request: Request; env: Env }): Promise<Response> => {
  const url = new URL(context.request.url);
  const repoParam = url.searchParams.get('repo') ?? '';
  const cleaned = repoParam
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^\/+|\/+$/g, '');

  const [owner, name] = cleaned.split('/');
  if (!owner || !name) {
    return new Response(JSON.stringify({ error: 'Missing or invalid ?repo=owner/name' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'RepoChronology-Edge/2.0',
  };
  if (context.env?.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${context.env.GITHUB_TOKEN}`;
  }

  try {
    const base = `https://api.github.com/repos/${owner}/${name}`;
    const [repoRes, headCommitsRes] = await Promise.all([
      fetch(base, { headers }),
      fetch(`${base}/commits?per_page=1`, { headers }),
    ]);

    if (!repoRes.ok || !headCommitsRes.ok) {
      return new Response(
        JSON.stringify({ error: 'GitHub API unavailable or rate-limited', status: repoRes.status }),
        { status: repoRes.status === 404 ? 404 : 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const repoMeta: any = await repoRes.json();
    const headCommits: any[] = await headCommitsRes.json();
    const totalCommits = parseLastPage(headCommitsRes.headers.get('Link'));

    // Sample 5 true chronological checkpoints from Commit #1 (page=totalCommits) to Latest (page=1)
    let checkpointCommits: any[] = [];
    if (totalCommits <= 5) {
      const allRes = await fetch(`${base}/commits?per_page=${totalCommits}`, { headers });
      const allData: any[] = allRes.ok ? await allRes.json() : headCommits;
      checkpointCommits = [...allData].reverse();
    } else {
      const targetPages = [
        totalCommits, // True Commit #1
        Math.max(2, Math.round(totalCommits * 0.75)),
        Math.max(2, Math.round(totalCommits * 0.5)),
        Math.max(2, Math.round(totalCommits * 0.25)),
        1, // Latest commit
      ];
      // Deduplicate pages while keeping chronological order
      const uniquePages = Array.from(new Set(targetPages));
      const pageResults = await Promise.all(
        uniquePages.map(async (page) => {
          if (page === 1) return headCommits[0];
          const r = await fetch(`${base}/commits?per_page=1&page=${page}`, { headers });
          if (!r.ok) return null;
          const arr: any[] = await r.json();
          return arr[0] ?? null;
        })
      );
      checkpointCommits = pageResults.filter(Boolean);
    }

    const milestones = await Promise.all(
      checkpointCommits.map(async (rc, mIdx) => {
        const sha: string = rc.sha;
        let detail: any = null;
        let treePaths: string[] = [];

        try {
          const [dRes, tRes] = await Promise.all([
            fetch(`${base}/commits/${sha}`, { headers }),
            fetch(`${base}/git/trees/${sha}?recursive=1`, { headers }),
          ]);
          if (dRes.ok) detail = await dRes.json();
          if (tRes.ok) {
            const tJson: any = await tRes.json();
            treePaths = (tJson.tree ?? [])
              .filter((n: any) => n.type === 'blob')
              .map((n: any) => n.path as string);
          }
        } catch {
          // ignore
        }

        const detailFiles = (detail?.files ?? []).slice(0, 18);
        const modMap = new Map<string, number>();
        for (const p of treePaths) {
          const segs = p.split('/');
          const mod = segs.length >= 2 ? `${segs[0]}/${segs[1]}` : segs[0];
          modMap.set(mod, (modMap.get(mod) ?? 0) + 1);
        }
        const topMods = Array.from(modMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6);

        const archNodes = [
          {
            id: 'root',
            label: name,
            kind: 'entry',
            x: 16,
            y: 50,
            summary: `${treePaths.length} files`,
            status: 'unchanged',
          },
          ...topMods.map(([mod, cnt], i) => ({
            id: `mod-${i}`,
            label: mod,
            kind: i === 0 ? 'core' : 'module',
            x: i % 2 === 0 ? 48 : 80,
            y: topMods.length === 1 ? 50 : Math.round(18 + (i / (topMods.length - 1)) * 64),
            filePath: detailFiles.find((f: any) => f.filename.startsWith(mod))?.filename,
            loc: cnt * 45,
            summary: `${cnt} file(s)`,
            status: 'modified',
          })),
        ];

        const archEdges = topMods.map(([, cnt], i) => ({
          from: 'root',
          to: `mod-${i}`,
          label: `${cnt} files`,
          style: 'solid',
        }));

        const files = buildNestedTree(detailFiles);
        const message: string = rc.commit?.message ?? 'Update';
        const lower = message.toLowerCase();
        const kind =
          mIdx === 0
            ? 'genesis'
            : lower.includes('revert')
              ? 'dead-end'
              : lower.includes('refactor')
                ? 'refactor'
                : mIdx === checkpointCommits.length - 1
                  ? 'release'
                  : 'feature';

        return {
          id: `edge-${sha.slice(0, 7)}`,
          index: mIdx,
          versionTag:
            mIdx === 0
              ? 'Commit #1'
              : mIdx === checkpointCommits.length - 1
                ? 'Latest'
                : `Era ${mIdx + 1}`,
          title: message.split('\n')[0].slice(0, 60),
          kind,
          summary: `Snapshot at ${sha.slice(0, 7)} spanning ${topMods.length} modules and ${treePaths.length} files.`,
          problemStatement: `Commit by ${rc.commit?.author?.name ?? 'contributor'}: "${message.split('\n')[0]}"`,
          architecturalDecisions: [`Modified ${detailFiles.length} file(s) in this checkpoint.`],
          dateRange: new Date(rc.commit?.author?.date ?? Date.now()).toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
          }),
          commits: [
            {
              sha,
              shortSha: sha.slice(0, 7),
              message,
              author: rc.commit?.author?.name ?? 'contributor',
              date: rc.commit?.author?.date ?? new Date().toISOString(),
              additions: detail?.stats?.additions ?? 0,
              deletions: detail?.stats?.deletions ?? 0,
            },
          ],
          primaryCommit: {
            sha,
            shortSha: sha.slice(0, 7),
            message,
            author: rc.commit?.author?.name ?? 'contributor',
            date: rc.commit?.author?.date ?? new Date().toISOString(),
            additions: detail?.stats?.additions ?? 0,
            deletions: detail?.stats?.deletions ?? 0,
          },
          files,
          defaultFilePath: detailFiles[0]?.filename ?? 'README.md',
          sparklineWeight: Math.min(100, Math.max(24, ((detail?.stats?.additions ?? 20) + 15) % 100)),
          archNodes,
          archEdges,
          metrics: {
            modulesCount: topMods.length || 1,
            totalLoc: Math.max(40, treePaths.length * 42),
            couplingScore: Math.max(18, 72 - mIdx * 9),
            perfLabel: 'Files in Tree',
            perfValue: `${treePaths.length || detailFiles.length} files`,
          },
          spotlights: [],
          inlineAnnotations: [],
          preview: {
            title: `${repoMeta.name} @ ${sha.slice(0, 7)}`,
            subtitle: `${topMods.length} modules • ${treePaths.length} files`,
            mode: 'repo-architecture',
            data: {
              sha: sha.slice(0, 7),
              author: rc.commit?.author?.name ?? 'contributor',
              filesChanged: detailFiles.length,
              totalTreeFiles: treePaths.length,
              additions: detail?.stats?.additions ?? 0,
              deletions: detail?.stats?.deletions ?? 0,
              modules: topMods.map(([m]) => m),
            },
          },
        };
      })
    );

    return new Response(
      JSON.stringify({
        id: `gh-${repoMeta.full_name}`,
        owner,
        name,
        fullName: repoMeta.full_name,
        description: repoMeta.description ?? 'Public GitHub repository architectural timeline.',
        stars: repoMeta.stargazers_count ?? 0,
        language: repoMeta.language ?? 'Code',
        source: 'github-live',
        defaultBranch: repoMeta.default_branch ?? 'main',
        totalCommits,
        milestones,
        generatedAt: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
      }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message ?? 'Edge error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
