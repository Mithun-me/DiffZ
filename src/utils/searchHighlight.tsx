import React from 'react';

/**
 * Highlight all occurrences of `query` in `text`.
 * Returns a React fragment with highlighted spans.
 */
export function highlightSearchText(
  text: string,
  query: string
): React.ReactNode {
  if (!query || !text) return text;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  if (parts.length <= 1) return text;

  return (
    <>
      {parts.map((part, i) => {
        if (part.toLowerCase() === query.toLowerCase()) {
          return (
            <mark
              key={i}
              className="bg-yellow-400/40 text-yellow-200 rounded px-0.5 search-highlight"
            >
              {part}
            </mark>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}

/**
 * Count all occurrences of `query` in `text` (case-insensitive).
 */
export function countMatches(text: string, query: string): number {
  if (!query || !text) return 0;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'gi');
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

/**
 * Find all line indices that contain a match for the query.
 */
export function findMatchingLineIndices(
  lines: { content: string; type: string }[],
  query: string,
  changesOnly: boolean
): number[] {
  if (!query) return [];
  const indices: number[] = [];
  const lowerQuery = query.toLowerCase();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (changesOnly && line.type === 'unchanged') continue;
    if (line.content.toLowerCase().includes(lowerQuery)) {
      indices.push(i);
    }
  }

  return indices;
}
