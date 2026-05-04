export interface FileData {
  name: string;
  content: string;
  size: number;
  type: string;
  lastModified: number;
  language?: string;
}

export interface DiffResult {
  id: string;
  timestamp: number;
  original: FileData;
  modified: FileData;
  stats: DiffStats;
  patches: DiffPatch[];
  unifiedDiff: string;
}

export interface DiffStats {
  additions: number;
  deletions: number;
  changes: number;
  totalLines: number;
  similarity: number;
}

export interface DiffPatch {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: DiffLine[];
}

export interface DiffLine {
  type: 'added' | 'removed' | 'unchanged' | 'header';
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export type DiffViewMode = 'split' | 'unified' | 'inline' | 'monaco';

export type DiffOutputFormat = 'side-by-side' | 'line-by-line';

export interface DiffOptions {
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
  contextLines: number;
  viewMode: DiffViewMode;
  lineWrap: boolean;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  originalName: string;
  modifiedName: string;
  stats: DiffStats;
}

export interface ImageDiffResult {
  original: string; // base64 data URL
  modified: string; // base64 data URL
  diffMode: 'side-by-side' | 'overlay' | 'slider' | 'difference';
}

export interface DiffSearchState {
  query: string;
  isOpen: boolean;
  currentMatch: number;
  totalMatches: number;
  changesOnly: boolean;
}

export interface DiffNavigationState {
  currentHunkIndex: number;
  totalHunks: number;
}

export type SupportedLanguage =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'css'
  | 'html'
  | 'json'
  | 'xml'
  | 'markdown'
  | 'yaml'
  | 'sql'
  | 'plaintext';
