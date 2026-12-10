import type { RepoStory } from '../types/chronology';
import { picoReactStory } from './stories/picoReact';
import { inkwellMdStory } from './stories/inkwellMd';
import { pixelPulseStory } from './stories/pixelPulse';

export const FEATURED_STORIES: RepoStory[] = [
  picoReactStory,
  inkwellMdStory,
  pixelPulseStory,
];

export function findFeaturedStory(query: string): RepoStory | undefined {
  const normalized = query
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/github\.com\//, '')
    .replace(/\/$/, '');
  return FEATURED_STORIES.find(
    (s) =>
      s.id.toLowerCase() === normalized ||
      s.name.toLowerCase() === normalized ||
      s.fullName.toLowerCase() === normalized
  );
}
