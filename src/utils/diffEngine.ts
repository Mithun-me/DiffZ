import { createTwoFilesPatch, diffLines, diffWords, diffChars, Change } from 'diff';
import type { DiffResult, DiffStats, DiffPatch, DiffLine, FileData, DiffOptions } from '../types';

/**
 * Core diff engine — runs entirely client-side
 */
export function computeDiff(
  original: FileData,
  modified: FileData,
  options: DiffOptions
): DiffResult {
  const id = crypto.randomUUID();
  const timestamp = Date.now();

  let origContent = original.content;
  let modContent = modified.content;

  // Apply options
  if (options.ignoreCase) {
    origContent = origContent.toLowerCase();
    modContent = modContent.toLowerCase();
  }

  if (options.ignoreWhitespace) {
    origContent = normalizeWhitespace(origContent);
    modContent = normalizeWhitespace(modContent);
  }

  // Compute line-based diff
  const changes = diffLines(origContent, modContent) as Change[];

  // Build patches
  const patches = buildPatches(changes, options.contextLines);

  // Compute stats
  const stats = computeStats(changes, origContent, modContent);

  // Generate unified diff string
  const unifiedDiff = createTwoFilesPatch(
    original.name,
    modified.name,
    origContent,
    modContent,
    'Original',
    'Modified',
    { context: options.contextLines }
  );

  return {
    id,
    timestamp,
    original,
    modified,
    stats,
    patches,
    unifiedDiff,
  };
}

function normalizeWhitespace(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .join('\n');
}

function buildPatches(
  changes: Change[],
  contextLines: number
): DiffPatch[] {
  const patches: DiffPatch[] = [];
  const lines: DiffLine[] = [];

  let oldLine = 1;
  let newLine = 1;

  for (const change of changes) {
    const changeLines = change.value.replace(/\n$/, '').split('\n');

    for (const line of changeLines) {
      if (change.added) {
        lines.push({
          type: 'added',
          content: line,
          newLineNumber: newLine++,
        });
      } else if (change.removed) {
        lines.push({
          type: 'removed',
          content: line,
          oldLineNumber: oldLine++,
        });
      } else {
        lines.push({
          type: 'unchanged',
          content: line,
          oldLineNumber: oldLine++,
          newLineNumber: newLine++,
        });
      }
    }
  }

  // Group into patches (hunks)
  let currentPatch: DiffPatch | null = null;
  let unchangedCount = 0;

  for (const line of lines) {
    if (line.type === 'unchanged') {
      unchangedCount++;
      if (unchangedCount > contextLines * 2 && currentPatch) {
        patches.push(currentPatch);
        currentPatch = null;
      }
    } else {
      if (!currentPatch) {
        currentPatch = {
          oldStart: line.oldLineNumber || line.newLineNumber || 1,
          oldLines: 0,
          newStart: line.newLineNumber || line.oldLineNumber || 1,
          newLines: 0,
          lines: [],
        };
        // Add context before
        const contextStart = Math.max(0, lines.indexOf(line) - contextLines);
        for (let i = contextStart; i < lines.indexOf(line); i++) {
          currentPatch.lines.push(lines[i]);
        }
      }
      unchangedCount = 0;
    }

    if (currentPatch) {
      if (!currentPatch.lines.includes(line)) {
        currentPatch.lines.push(line);
      }
      if (line.type === 'removed' || line.type === 'unchanged') {
        currentPatch.oldLines++;
      }
      if (line.type === 'added' || line.type === 'unchanged') {
        currentPatch.newLines++;
      }
    }
  }

  if (currentPatch) {
    patches.push(currentPatch);
  }

  return patches;
}

function computeStats(
  changes: Change[],
  original: string,
  modified: string
): DiffStats {
  let additions = 0;
  let deletions = 0;

  for (const change of changes) {
    const lineCount = change.value.replace(/\n$/, '').split('\n').length;
    if (change.added) additions += lineCount;
    else if (change.removed) deletions += lineCount;
  }

  const totalLines = Math.max(
    original.split('\n').length,
    modified.split('\n').length
  );

  // Compute similarity using Levenshtein-like metric
  const maxLen = Math.max(original.length, modified.length);
  const changedChars = changes.reduce((acc, c) => {
    if (c.added || c.removed) return acc + c.value.length;
    return acc;
  }, 0);
  const similarity = maxLen > 0 ? Math.round(((maxLen - changedChars / 2) / maxLen) * 100) : 100;

  return {
    additions,
    deletions,
    changes: additions + deletions,
    totalLines,
    similarity: Math.max(0, Math.min(100, similarity)),
  };
}

/**
 * Get word-level diff for inline highlighting
 */
export function computeWordDiff(
  oldLine: string,
  newLine: string
): { old: { text: string; highlight: boolean }[]; new: { text: string; highlight: boolean }[] } {
  const changes = diffWords(oldLine, newLine);
  const oldParts: { text: string; highlight: boolean }[] = [];
  const newParts: { text: string; highlight: boolean }[] = [];

  for (const change of changes) {
    if (change.added) {
      newParts.push({ text: change.value, highlight: true });
    } else if (change.removed) {
      oldParts.push({ text: change.value, highlight: true });
    } else {
      oldParts.push({ text: change.value, highlight: false });
      newParts.push({ text: change.value, highlight: false });
    }
  }

  return { old: oldParts, new: newParts };
}

/**
 * Character-level diff for precise highlighting
 */
export function computeCharDiff(oldText: string, newText: string) {
  return diffChars(oldText, newText);
}
