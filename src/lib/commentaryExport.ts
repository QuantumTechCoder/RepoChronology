import type { DirectorNote } from '../types/chronology';

export interface StoryExportPayload {
  repoFullName: string;
  exportedAt: string;
  notes: DirectorNote[];
}

export function encodeCommentaryToUrlHash(payload: StoryExportPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return `#story=${btoa(binary)}`;
}

export function decodeCommentaryFromUrlHash(hash: string): StoryExportPayload | null {
  if (!hash.startsWith('#story=')) return null;
  try {
    const b64 = hash.slice('#story='.length);
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as StoryExportPayload;
  } catch {
    return null;
  }
}

export function downloadStoryJson(payload: StoryExportPayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${payload.repoFullName.replace('/', '-')}-chronology.json`;
  a.click();
  URL.revokeObjectURL(url);
}
