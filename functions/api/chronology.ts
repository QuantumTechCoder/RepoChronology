/**
 * Cloudflare Pages Function: /api/chronology
 * Fetches public GitHub repo commits & trees and groups them into architectural milestones,
 * with optional GITHUB_TOKEN support via environment variables.
 */

interface Env {
  GITHUB_TOKEN?: string;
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
    const [repoRes, commitsRes] = await Promise.all([
      fetch(base, { headers }),
      fetch(`${base}/commits?per_page=25`, { headers }),
    ]);

    if (!repoRes.ok || !commitsRes.ok) {
      return new Response(
        JSON.stringify({ error: 'GitHub API unavailable or rate-limited', status: repoRes.status }),
        { status: repoRes.status === 404 ? 404 : 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const repoMeta: any = await repoRes.json();
    const rawCommits: any[] = await commitsRes.json();
    const chronological = [...rawCommits].reverse();

    const sampleCount = Math.min(5, chronological.length);
    const step = Math.max(1, Math.floor(chronological.length / sampleCount));
    const indices: number[] = [];
    for (let i = 0; i < chronological.length && indices.length < sampleCount - 1; i += step) {
      indices.push(i);
    }
    if (chronological.length > 0 && !indices.includes(chronological.length - 1)) {
      indices.push(chronological.length - 1);
    }

    const milestones = await Promise.all(
      indices.map(async (commitIdx, mIdx) => {
        const rc = chronological[commitIdx];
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

        const detailFiles = (detail?.files ?? []).slice(0, 14);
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
            x: i % 2 === 0 ? 52 : 82,
            y: topMods.length === 1 ? 50 : Math.round(18 + (i / (topMods.length - 1)) * 64),
            filePath: detailFiles.find((f: any) => f.filename.startsWith(mod))?.filename,
            loc: cnt * 45,
            summary: `${cnt} file(s)`,
            status: 'modified',
          })),
        ];

        const archEdges = topMods.map(([_, cnt], i) => ({
          from: 'root',
          to: `mod-${i}`,
          label: `${cnt} files`,
          style: 'solid',
        }));

        const files = detailFiles.map((f: any) => ({
          path: f.filename,
          name: f.filename.split('/').pop(),
          type: 'file',
          status: f.status === 'removed' ? 'deleted' : f.status === 'added' ? 'added' : 'modified',
          language: f.filename.split('.').pop() ?? 'text',
          additions: f.additions ?? 0,
          deletions: f.deletions ?? 0,
          content: f.patch ?? `// ${f.filename}`,
          previousContent: '',
        }));

        const message: string = rc.commit?.message ?? 'Update';
        const lower = message.toLowerCase();
        const kind =
          mIdx === 0
            ? 'genesis'
            : lower.includes('revert')
              ? 'dead-end'
              : lower.includes('refactor')
                ? 'refactor'
                : mIdx === indices.length - 1
                  ? 'release'
                  : 'feature';

        return {
          id: `edge-${sha.slice(0, 7)}`,
          index: mIdx,
          versionTag: mIdx === 0 ? 'Commit #1' : mIdx === indices.length - 1 ? 'Latest' : `Era ${mIdx + 1}`,
          title: message.split('\n')[0].slice(0, 60),
          kind,
          summary: `Snapshot at ${sha.slice(0, 7)} spanning ${topMods.length} modules and ${treePaths.length} files.`,
          problemStatement: `Commit by ${rc.commit?.author?.name ?? 'contributor'}: "${message.split('\n')[0]}"`,
          architecturalDecisions: [`Modified ${files.length} file(s) in this checkpoint.`],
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
          defaultFilePath: files[0]?.path ?? 'README.md',
          sparklineWeight: Math.min(100, Math.max(24, ((detail?.stats?.additions ?? 20) + 15) % 100)),
          archNodes,
          archEdges,
          metrics: {
            modulesCount: topMods.length || 1,
            totalLoc: Math.max(40, treePaths.length * 42),
            couplingScore: Math.max(18, 72 - mIdx * 9),
            perfLabel: 'Files in Tree',
            perfValue: `${treePaths.length || files.length} files`,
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
              filesChanged: files.length,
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
        totalCommits: chronological.length,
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
