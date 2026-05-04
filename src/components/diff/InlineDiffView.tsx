import { useMemo, useCallback, useRef, useEffect, MutableRefObject } from 'react';
import { diffLines, diffWords } from 'diff';
import { FixedSizeList as List } from 'react-window';
import type { DiffResult } from '../../types';
import { highlightSearchText } from '../../utils/searchHighlight';

interface InlineDiffViewProps {
  result: DiffResult;
  lineWrap: boolean;
  searchQuery: string;
  scrollToIndex?: number;
  listRef?: MutableRefObject<any>;
  onItemsRendered?: (info: { visibleStartIndex: number; visibleStopIndex: number }) => void;
}

interface InlineLine {
  type: 'unchanged' | 'added' | 'removed' | 'collapsed';
  content: string;
  lineNum: number;
  parts?: { text: string; highlight: boolean }[];
  collapsedCount?: number;
  expandIndex?: number;
}

const ROW_HEIGHT = 24;
const COLLAPSE_THRESHOLD = 8;

export default function InlineDiffView({
  result,
  lineWrap,
  searchQuery,
  scrollToIndex,
  listRef: externalListRef,
  onItemsRendered,
}: InlineDiffViewProps) {
  const internalListRef = useRef<any>(null);
  const expandedSections = useRef<Set<number>>(new Set());

  // Build line-based inline diff instead of character-based (much faster)
  const lines = useMemo(() => {
    const allLines: InlineLine[] = [];
    const changes = diffLines(result.original.content, result.modified.content);
    let lineNum = 1;

    const collected: { type: 'unchanged' | 'added' | 'removed'; lines: string[] }[] = [];
    for (const change of changes) {
      const changeLines = change.value.replace(/\n$/, '').split('\n');
      if (change.added) {
        collected.push({ type: 'added', lines: changeLines });
      } else if (change.removed) {
        collected.push({ type: 'removed', lines: changeLines });
      } else {
        collected.push({ type: 'unchanged', lines: changeLines });
      }
    }

    for (let c = 0; c < collected.length; c++) {
      const block = collected[c];

      if (block.type === 'unchanged') {
        // Collapsible unchanged regions
        if (block.lines.length > COLLAPSE_THRESHOLD && !expandedSections.current.has(allLines.length)) {
          const showCount = 3;
          for (let i = 0; i < showCount; i++) {
            allLines.push({ type: 'unchanged', content: block.lines[i], lineNum: lineNum++ });
          }
          const hiddenCount = block.lines.length - showCount * 2;
          if (hiddenCount > 0) {
            allLines.push({ type: 'collapsed', content: '', lineNum: 0, collapsedCount: hiddenCount, expandIndex: allLines.length });
            lineNum += hiddenCount;
          }
          for (let i = block.lines.length - showCount; i < block.lines.length; i++) {
            allLines.push({ type: 'unchanged', content: block.lines[i], lineNum: lineNum++ });
          }
        } else {
          for (const text of block.lines) {
            allLines.push({ type: 'unchanged', content: text, lineNum: lineNum++ });
          }
        }
      } else if (block.type === 'removed') {
        const nextBlock = collected[c + 1];
        if (nextBlock && nextBlock.type === 'added') {
          const maxLen = Math.max(block.lines.length, nextBlock.lines.length);
          const limit = Math.min(maxLen, 500);
          for (let i = 0; i < limit; i++) {
            const oldLine = block.lines[i] || '';
            const newLine = nextBlock.lines[i] || '';

            if (oldLine && newLine) {
              const wordChanges = diffWords(oldLine, newLine);
              const removedParts: { text: string; highlight: boolean }[] = [];
              const addedParts: { text: string; highlight: boolean }[] = [];

              for (const wc of wordChanges) {
                if (wc.added) addedParts.push({ text: wc.value, highlight: true });
                else if (wc.removed) removedParts.push({ text: wc.value, highlight: true });
                else {
                  removedParts.push({ text: wc.value, highlight: false });
                  addedParts.push({ text: wc.value, highlight: false });
                }
              }

              if (oldLine) allLines.push({ type: 'removed', content: oldLine, lineNum: lineNum++, parts: removedParts });
              if (newLine) allLines.push({ type: 'added', content: newLine, lineNum: lineNum++, parts: addedParts });
            } else {
              if (oldLine) allLines.push({ type: 'removed', content: oldLine, lineNum: lineNum++ });
              if (newLine) allLines.push({ type: 'added', content: newLine, lineNum: lineNum++ });
            }
          }
          c++;
        } else {
          for (const text of block.lines) {
            allLines.push({ type: 'removed', content: text, lineNum: lineNum++ });
          }
        }
      } else if (block.type === 'added') {
        for (const text of block.lines) {
          allLines.push({ type: 'added', content: text, lineNum: lineNum++ });
        }
      }
    }

    return allLines;
  }, [result]);

  // Sync external listRef
  useEffect(() => {
    if (externalListRef) {
      externalListRef.current = internalListRef.current;
    }
  });

  // Scroll to index
  useEffect(() => {
    if (scrollToIndex !== undefined && scrollToIndex >= 0 && internalListRef.current) {
      internalListRef.current.scrollToItem(scrollToIndex, 'center');
    }
  }, [scrollToIndex]);

  const listHeight = Math.min(lines.length * ROW_HEIGHT, 70 * 16);
  const wrapClass = lineWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre overflow-hidden text-ellipsis';

  const handleExpand = useCallback((expandIdx: number) => {
    expandedSections.current.add(expandIdx);
    internalListRef.current?.forceUpdate?.();
  }, []);

  const Row = useCallback(
    ({ index, style }: { index: number; style: React.CSSProperties }) => {
      const line = lines[index];

      if (line.type === 'collapsed') {
        return (
          <div style={style} className="flex items-center justify-center">
            <button
              onClick={() => handleExpand(line.expandIndex!)}
              className="w-full h-full bg-gray-800/40 hover:bg-gray-800/70 text-center text-xs text-gray-500 hover:text-gray-300 leading-6 transition-colors cursor-pointer"
            >
              ⋯ {line.collapsedCount} unchanged lines — click to expand ⋯
            </button>
          </div>
        );
      }

      const bgClass = {
        unchanged: 'hover:bg-gray-900/50',
        added: 'bg-green-500/8 hover:bg-green-500/15',
        removed: 'bg-red-500/8 hover:bg-red-500/15',
      }[line.type] || '';

      const prefixChar = {
        unchanged: ' ',
        added: '+',
        removed: '-',
      }[line.type] || '';

      const prefixColor = {
        unchanged: 'text-gray-600',
        added: 'text-green-500',
        removed: 'text-red-500',
      }[line.type] || '';

      const renderContent = () => {
        if (line.parts) {
          return line.parts.map((part, j) => (
            <span
              key={j}
              className={
                part.highlight
                  ? line.type === 'removed'
                    ? 'bg-red-500/30 rounded px-0.5'
                    : 'bg-green-500/30 rounded px-0.5'
                  : ''
              }
            >
              {searchQuery ? highlightSearchText(part.text, searchQuery) : part.text}
            </span>
          ));
        }
        if (searchQuery) {
          return highlightSearchText(line.content, searchQuery);
        }
        return line.content;
      };

      return (
        <div style={style} className={`flex ${bgClass} transition-colors`}>
          <span className="diff-line-number py-0.5 flex-shrink-0 w-12 leading-5">
            {line.lineNum}
          </span>
          <span className={`w-5 text-center py-0.5 flex-shrink-0 text-xs leading-5 ${prefixColor}`}>
            {prefixChar}
          </span>
          <span className={`flex-1 py-0.5 pr-4 ${wrapClass} leading-5`}>
            {renderContent()}
          </span>
        </div>
      );
    },
    [lines, searchQuery, wrapClass, handleExpand]
  );

  return (
    <div className="card overflow-hidden animate-fade-in">
      <div className="px-4 py-2 bg-gray-900/80 border-b border-gray-800 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-400">Inline Diff</span>
        <span className="text-xs text-gray-600">
          {result.original.name} → {result.modified.name}
        </span>
      </div>

      <div className="font-mono text-sm">
        <List
          ref={internalListRef}
          height={listHeight}
          itemCount={lines.length}
          itemSize={ROW_HEIGHT}
          width="100%"
          overscanCount={20}
          onItemsRendered={onItemsRendered}
        >
          {Row}
        </List>
      </div>
    </div>
  );
}
