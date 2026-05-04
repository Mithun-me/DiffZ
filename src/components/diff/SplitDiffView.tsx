import { useMemo, useCallback, useRef, useEffect, MutableRefObject } from 'react';
import { FixedSizeList as List } from 'react-window';
import type { DiffResult } from '../../types';
import { computeWordDiff } from '../../utils/diffEngine';
import { highlightSearchText } from '../../utils/searchHighlight';

interface SplitDiffViewProps {
  result: DiffResult;
  lineWrap: boolean;
  searchQuery: string;
  scrollToIndex?: number;
  listRef?: MutableRefObject<any>;
  onItemsRendered?: (info: { visibleStartIndex: number; visibleStopIndex: number }) => void;
}

interface LineEntry {
  num?: number;
  content: string;
  type: 'unchanged' | 'added' | 'removed' | 'empty' | 'separator' | 'collapsed';
  collapsedCount?: number;
  expandIndex?: number;
}

const ROW_HEIGHT = 24;
const COLLAPSE_THRESHOLD = 8;

export default function SplitDiffView({
  result,
  lineWrap,
  searchQuery,
  scrollToIndex,
  listRef: externalListRef,
  onItemsRendered,
}: SplitDiffViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const internalListRef = useRef<any>(null);
  const expandedSections = useRef<Set<number>>(new Set());

  const { leftLines, rightLines } = useMemo(() => {
    const left: LineEntry[] = [];
    const right: LineEntry[] = [];

    for (const patch of result.patches) {
      // Detect runs of unchanged lines for collapsing
      let unchangedRun: { left: LineEntry[]; right: LineEntry[] } = { left: [], right: [] };

      const flushUnchanged = () => {
        if (unchangedRun.left.length > COLLAPSE_THRESHOLD && !expandedSections.current.has(left.length)) {
          // Show first 3, collapse middle, show last 3
          const showCount = 3;
          for (let i = 0; i < showCount; i++) {
            left.push(unchangedRun.left[i]);
            right.push(unchangedRun.right[i]);
          }
          const hiddenCount = unchangedRun.left.length - showCount * 2;
          if (hiddenCount > 0) {
            left.push({ type: 'collapsed', content: '', num: undefined, collapsedCount: hiddenCount, expandIndex: left.length });
            right.push({ type: 'collapsed', content: '', num: undefined, collapsedCount: hiddenCount, expandIndex: left.length - 1 });
          }
          for (let i = unchangedRun.left.length - showCount; i < unchangedRun.left.length; i++) {
            left.push(unchangedRun.left[i]);
            right.push(unchangedRun.right[i]);
          }
        } else {
          left.push(...unchangedRun.left);
          right.push(...unchangedRun.right);
        }
        unchangedRun = { left: [], right: [] };
      };

      for (const line of patch.lines) {
        if (line.type === 'unchanged') {
          unchangedRun.left.push({ num: line.oldLineNumber, content: line.content, type: 'unchanged' });
          unchangedRun.right.push({ num: line.newLineNumber, content: line.content, type: 'unchanged' });
        } else {
          if (unchangedRun.left.length > 0) flushUnchanged();
          if (line.type === 'removed') {
            left.push({ num: line.oldLineNumber, content: line.content, type: 'removed' });
            right.push({ num: undefined, content: '', type: 'empty' });
          } else if (line.type === 'added') {
            left.push({ num: undefined, content: '', type: 'empty' });
            right.push({ num: line.newLineNumber, content: line.content, type: 'added' });
          }
        }
      }
      if (unchangedRun.left.length > 0) flushUnchanged();

      // Separator between patches
      left.push({ type: 'separator', content: '', num: undefined });
      right.push({ type: 'separator', content: '', num: undefined });
    }

    // Remove last separator
    if (left.length > 0 && left[left.length - 1].type === 'separator') {
      left.pop();
      right.pop();
    }

    return { leftLines: left, rightLines: right };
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

  // Pre-compute word diffs for paired removed+added lines
  const pairedWordDiffs = useMemo(() => {
    const diffs: Map<number, ReturnType<typeof computeWordDiff>> = new Map();
    const limit = Math.min(leftLines.length, 10000);
    for (let i = 0; i < limit; i++) {
      if (leftLines[i].type === 'removed' && rightLines[i].type === 'added') {
        diffs.set(i, computeWordDiff(leftLines[i].content, rightLines[i].content));
      }
    }
    return diffs;
  }, [leftLines, rightLines]);

  const listHeight = Math.min(leftLines.length * ROW_HEIGHT, 70 * 16);

  const handleExpand = useCallback((expandIdx: number) => {
    expandedSections.current.add(expandIdx);
    // Force re-render by resetting the list
    internalListRef.current?.forceUpdate?.();
  }, []);

  const wrapClass = lineWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre overflow-hidden text-ellipsis';

  const Row = useCallback(
    ({ index, style }: { index: number; style: React.CSSProperties }) => {
      const leftLine = leftLines[index];
      const rightLine = rightLines[index];
      const wordDiff = pairedWordDiffs.get(index);

      if (leftLine.type === 'separator') {
        return (
          <div style={style} className="grid grid-cols-2 divide-x divide-gray-800">
            <div className="bg-gray-900/30 text-center text-xs text-gray-600 leading-6">⋯</div>
            <div className="bg-gray-900/30 text-center text-xs text-gray-600 leading-6">⋯</div>
          </div>
        );
      }

      if (leftLine.type === 'collapsed') {
        return (
          <div style={style} className="grid grid-cols-2 divide-x divide-gray-800">
            <button
              onClick={() => handleExpand(leftLine.expandIndex!)}
              className="bg-gray-800/40 hover:bg-gray-800/70 text-center text-xs text-gray-500 hover:text-gray-300 leading-6 transition-colors cursor-pointer"
            >
              ⋯ {leftLine.collapsedCount} unchanged lines — click to expand ⋯
            </button>
            <button
              onClick={() => handleExpand(leftLine.expandIndex!)}
              className="bg-gray-800/40 hover:bg-gray-800/70 text-center text-xs text-gray-500 hover:text-gray-300 leading-6 transition-colors cursor-pointer"
            >
              ⋯ {leftLine.collapsedCount} unchanged lines — click to expand ⋯
            </button>
          </div>
        );
      }

      return (
        <div style={style} className="grid grid-cols-2 divide-x divide-gray-800 group">
          <DiffLineRow line={leftLine} wordParts={wordDiff?.old} searchQuery={searchQuery} wrapClass={wrapClass} />
          <DiffLineRow line={rightLine} wordParts={wordDiff?.new} searchQuery={searchQuery} wrapClass={wrapClass} />
        </div>
      );
    },
    [leftLines, rightLines, pairedWordDiffs, searchQuery, wrapClass, handleExpand]
  );

  return (
    <div className="card overflow-hidden animate-fade-in" ref={containerRef}>
      <div className="grid grid-cols-2 divide-x divide-gray-800">
        <div className="px-4 py-2 bg-gray-900/80 border-b border-gray-800">
          <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
            Original — {result.original.name}
          </span>
        </div>
        <div className="px-4 py-2 bg-gray-900/80 border-b border-gray-800">
          <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
            Modified — {result.modified.name}
          </span>
        </div>
      </div>

      <div className="font-mono text-sm">
        <List
          ref={internalListRef}
          height={listHeight}
          itemCount={leftLines.length}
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

function DiffLineRow({
  line,
  wordParts,
  searchQuery,
  wrapClass,
}: {
  line: LineEntry;
  wordParts?: { text: string; highlight: boolean }[];
  searchQuery: string;
  wrapClass: string;
}) {
  const bgClass = {
    unchanged: 'hover:bg-gray-900/50',
    added: 'bg-green-500/8 hover:bg-green-500/15',
    removed: 'bg-red-500/8 hover:bg-red-500/15',
    empty: 'bg-gray-900/20',
    separator: '',
    collapsed: '',
  }[line.type];

  const prefixClass = {
    unchanged: 'text-gray-600',
    added: 'text-green-500',
    removed: 'text-red-500',
    empty: '',
    separator: '',
    collapsed: '',
  }[line.type];

  const prefix = {
    unchanged: ' ',
    added: '+',
    removed: '-',
    empty: '',
    separator: '',
    collapsed: '',
  }[line.type];

  const renderContent = () => {
    if (wordParts) {
      return wordParts.map((part, j) => (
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
    if (searchQuery && line.content) {
      return highlightSearchText(line.content, searchQuery);
    }
    return <span>{line.content}</span>;
  };

  return (
    <div className={`flex h-full ${bgClass} transition-colors`}>
      <span className="diff-line-number py-0.5 flex-shrink-0 leading-5">
        {line.num ?? ''}
      </span>
      <span className={`w-5 text-center py-0.5 flex-shrink-0 text-xs leading-5 ${prefixClass}`}>
        {prefix}
      </span>
      <span className={`flex-1 py-0.5 pr-4 ${wrapClass} leading-5`}>
        {renderContent()}
      </span>
    </div>
  );
}
