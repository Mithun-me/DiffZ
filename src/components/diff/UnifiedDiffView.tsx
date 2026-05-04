import { useMemo, useCallback, useRef, useEffect, MutableRefObject } from 'react';
import { FixedSizeList as List } from 'react-window';
import type { DiffResult } from '../../types';
import { highlightSearchText } from '../../utils/searchHighlight';

interface UnifiedDiffViewProps {
  result: DiffResult;
  lineWrap: boolean;
  searchQuery: string;
  scrollToIndex?: number;
  listRef?: MutableRefObject<any>;
  onItemsRendered?: (info: { visibleStartIndex: number; visibleStopIndex: number }) => void;
}

interface UnifiedLine {
  type: 'unchanged' | 'added' | 'removed' | 'header' | 'collapsed';
  content: string;
  oldNum?: number;
  newNum?: number;
  collapsedCount?: number;
  expandIndex?: number;
}

const ROW_HEIGHT = 24;
const COLLAPSE_THRESHOLD = 8;

export default function UnifiedDiffView({
  result,
  lineWrap,
  searchQuery,
  scrollToIndex,
  listRef: externalListRef,
  onItemsRendered,
}: UnifiedDiffViewProps) {
  const internalListRef = useRef<any>(null);
  const expandedSections = useRef<Set<number>>(new Set());

  const lines = useMemo(() => {
    const allLines: UnifiedLine[] = [];

    for (const patch of result.patches) {
      allLines.push({
        type: 'header',
        content: `@@ -${patch.oldStart},${patch.oldLines} +${patch.newStart},${patch.newLines} @@`,
        oldNum: undefined,
        newNum: undefined,
      });

      let unchangedRun: UnifiedLine[] = [];

      const flushUnchanged = () => {
        if (unchangedRun.length > COLLAPSE_THRESHOLD && !expandedSections.current.has(allLines.length)) {
          const showCount = 3;
          for (let i = 0; i < showCount; i++) allLines.push(unchangedRun[i]);
          const hiddenCount = unchangedRun.length - showCount * 2;
          if (hiddenCount > 0) {
            allLines.push({ type: 'collapsed', content: '', collapsedCount: hiddenCount, expandIndex: allLines.length });
          }
          for (let i = unchangedRun.length - showCount; i < unchangedRun.length; i++) allLines.push(unchangedRun[i]);
        } else {
          allLines.push(...unchangedRun);
        }
        unchangedRun = [];
      };

      for (const line of patch.lines) {
        if (line.type === 'unchanged') {
          unchangedRun.push({
            type: 'unchanged',
            content: line.content,
            oldNum: line.oldLineNumber,
            newNum: line.newLineNumber,
          });
        } else {
          if (unchangedRun.length > 0) flushUnchanged();
          allLines.push({
            type: line.type as UnifiedLine['type'],
            content: line.content,
            oldNum: line.oldLineNumber,
            newNum: line.newLineNumber,
          });
        }
      }
      if (unchangedRun.length > 0) flushUnchanged();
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

      if (line.type === 'header') {
        return (
          <div
            style={style}
            className="bg-blue-500/5 text-blue-400 text-xs py-1 px-4 border-y border-gray-800/50 leading-5 flex items-center"
          >
            {line.content}
          </div>
        );
      }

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

      return (
        <div style={style} className={`flex ${bgClass} transition-colors group`}>
          <span className="diff-line-number py-0.5 flex-shrink-0 w-10 leading-5">
            {line.oldNum ?? ''}
          </span>
          <span className="diff-line-number py-0.5 flex-shrink-0 w-10 leading-5">
            {line.newNum ?? ''}
          </span>
          <span className={`w-5 text-center py-0.5 flex-shrink-0 text-xs leading-5 ${prefixColor}`}>
            {prefixChar}
          </span>
          <span className={`flex-1 py-0.5 pr-4 ${wrapClass} leading-5`}>
            {searchQuery ? highlightSearchText(line.content, searchQuery) : line.content}
          </span>
        </div>
      );
    },
    [lines, searchQuery, wrapClass, handleExpand]
  );

  return (
    <div className="card overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="px-4 py-2 bg-gray-900/80 border-b border-gray-800 flex items-center gap-3">
        <span className="text-xs font-semibold text-blue-400">{result.original.name}</span>
        <span className="text-gray-600">→</span>
        <span className="text-xs font-semibold text-purple-400">{result.modified.name}</span>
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
