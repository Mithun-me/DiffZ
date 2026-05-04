import { useRef, useCallback, useMemo, useState } from 'react';
import type { DiffResult, DiffViewMode } from '../../types';
import SplitDiffView from './SplitDiffView';
import UnifiedDiffView from './UnifiedDiffView';
import InlineDiffView from './InlineDiffView';
import MonacoDiffView from './MonacoDiffView';
import DiffSearch from './DiffSearch';
import DiffMinimap from './DiffMinimap';

export interface DiffViewerHandle {
  scrollToLine: (index: number) => void;
}

interface DiffViewerProps {
  result: DiffResult;
  viewMode: DiffViewMode;
  lineWrap: boolean;
  searchOpen: boolean;
  onCloseSearch: () => void;
  searchQuery: string;
  onSearchQueryChange: (query: string, changesOnly: boolean) => void;
  currentMatch: number;
  totalMatches: number;
  onNextMatch: () => void;
  onPrevMatch: () => void;
  scrollToIndex?: number;
}

export default function DiffViewer({
  result,
  viewMode,
  lineWrap,
  searchOpen,
  onCloseSearch,
  searchQuery,
  onSearchQueryChange,
  currentMatch,
  totalMatches,
  onNextMatch,
  onPrevMatch,
  scrollToIndex,
}: DiffViewerProps) {
  const listRef = useRef<any>(null);
  const [visibleStart, setVisibleStart] = useState(0);
  const [visibleEnd, setVisibleEnd] = useState(30);

  const handleScrollToLine = useCallback((lineIndex: number) => {
    listRef.current?.scrollToItem?.(lineIndex, 'center');
  }, []);

  const handleItemsRendered = useCallback(
    ({ visibleStartIndex, visibleStopIndex }: { visibleStartIndex: number; visibleStopIndex: number }) => {
      setVisibleStart(visibleStartIndex);
      setVisibleEnd(visibleStopIndex);
    },
    []
  );

  // Total line count for minimap
  const totalLines = useMemo(() => {
    let count = 0;
    for (const patch of result.patches) {
      count += patch.lines.length;
    }
    return count;
  }, [result]);

  const isMonaco = viewMode === 'monaco';

  const renderDiffView = () => {
    switch (viewMode) {
      case 'split':
        return (
          <SplitDiffView
            result={result}
            lineWrap={lineWrap}
            searchQuery={searchQuery}
            scrollToIndex={scrollToIndex}
            listRef={listRef}
            onItemsRendered={handleItemsRendered}
          />
        );
      case 'unified':
        return (
          <UnifiedDiffView
            result={result}
            lineWrap={lineWrap}
            searchQuery={searchQuery}
            scrollToIndex={scrollToIndex}
            listRef={listRef}
            onItemsRendered={handleItemsRendered}
          />
        );
      case 'inline':
        return (
          <InlineDiffView
            result={result}
            lineWrap={lineWrap}
            searchQuery={searchQuery}
            scrollToIndex={scrollToIndex}
            listRef={listRef}
            onItemsRendered={handleItemsRendered}
          />
        );
      case 'monaco':
        return <MonacoDiffView result={result} lineWrap={lineWrap} />;
      default:
        return (
          <SplitDiffView
            result={result}
            lineWrap={lineWrap}
            searchQuery={searchQuery}
            scrollToIndex={scrollToIndex}
            listRef={listRef}
            onItemsRendered={handleItemsRendered}
          />
        );
    }
  };

  return (
    <div className="relative">
      {/* Search bar */}
      <DiffSearch
        isOpen={searchOpen}
        onClose={onCloseSearch}
        onSearch={onSearchQueryChange}
        onNextMatch={onNextMatch}
        onPrevMatch={onPrevMatch}
        currentMatch={currentMatch}
        totalMatches={totalMatches}
      />

      <div className="flex">
        {/* Main diff area */}
        <div className="flex-1 min-w-0">
          {renderDiffView()}
        </div>

        {/* Minimap — only for non-Monaco views */}
        {!isMonaco && totalLines > 0 && (
          <DiffMinimap
            result={result}
            totalLines={totalLines}
            visibleStart={visibleStart}
            visibleEnd={visibleEnd}
            onClickLine={handleScrollToLine}
          />
        )}
      </div>
    </div>
  );
}
