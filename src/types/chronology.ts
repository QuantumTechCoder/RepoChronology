export type FileStatus = 'added' | 'modified' | 'deleted' | 'unchanged';

export interface FileNode {
  path: string;
  name: string;
  type: 'file' | 'dir';
  status: FileStatus;
  language?: string;
  content?: string;
  previousContent?: string;
  additions?: number;
  deletions?: number;
  children?: FileNode[];
}

export type NoteTag = 'architecture' | 'tradeoff' | 'bugfix' | 'dead-end';

export interface DirectorNote {
  id: string;
  milestoneId: string;
  filePath: string;
  lineNumber: number;
  author: string;
  markdown: string;
  createdAt: string;
  tag?: NoteTag;
}

export type MilestoneKind = 'genesis' | 'feature' | 'refactor' | 'dead-end' | 'release';

export interface ArchNode {
  id: string;
  label: string;
  kind: 'entry' | 'core' | 'module' | 'storage' | 'experimental' | 'reverted';
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  filePath?: string;
  loc?: number;
  summary: string;
  status: FileStatus;
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
  style?: 'solid' | 'dashed' | 'reverted';
}

export interface ArchMetrics {
  modulesCount: number;
  totalLoc: number;
  couplingScore: number; // 1-100 lower is looser coupling
  perfLabel: string;
  perfValue: string;
}

export interface CodeSpotlight {
  id: string;
  filePath: string;
  startLine: number;
  endLine: number;
  title: string;
  explanation: string;
}

export interface LivePreviewState {
  title: string;
  subtitle: string;
  mode: 'react-tree' | 'markdown-editor' | 'game-canvas' | 'repo-architecture';
  data: Record<string, unknown>;
}

export interface CommitRef {
  sha: string;
  shortSha: string;
  message: string;
  author: string;
  date: string;
  additions: number;
  deletions: number;
  prNumber?: number;
  branch?: string;
}

export interface Milestone {
  id: string;
  index: number;
  versionTag: string;
  title: string;
  kind: MilestoneKind;
  summary: string;
  problemStatement: string;
  architecturalDecisions: string[];
  deadEndReason?: string;
  dateRange: string;
  commits: CommitRef[];
  primaryCommit: CommitRef;
  files: FileNode[];
  defaultFilePath: string;
  sparklineWeight: number;
  archNodes: ArchNode[];
  archEdges: ArchEdge[];
  metrics: ArchMetrics;
  spotlights: CodeSpotlight[];
  inlineAnnotations: DirectorNote[];
  preview: LivePreviewState;
}

export interface RepoStory {
  id: string;
  owner: string;
  name: string;
  fullName: string;
  description: string;
  stars: number;
  language: string;
  source: 'featured' | 'github-live';
  defaultBranch: string;
  totalCommits: number;
  milestones: Milestone[];
  generatedAt: string;
}

export type DiffViewMode = 'unified' | 'split';
export type StageTab = 'architecture' | 'diff' | 'snapshot' | 'preview';
