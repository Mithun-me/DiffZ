import { useCallback, useState, useMemo, useEffect, useRef } from 'react';
import { GitCompareArrows, Loader2 } from 'lucide-react';
import { useDiff } from '../context/DiffContext';
import FileDropzone from '../components/common/FileDropzone';
import DiffOptionsPanel from '../components/common/DiffOptionsPanel';
import StatsBar from '../components/common/StatsBar';
import DiffViewer from '../components/diff/DiffViewer';
import DiffToolbar from '../components/diff/DiffToolbar';
import KeyboardShortcuts from '../components/common/KeyboardShortcuts';
import { computeDiff } from '../utils/diffEngine';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { findMatchingLineIndices } from '../utils/searchHighlight';
import { exportDiffAsHtml } from '../utils/htmlExporter';
import type { FileData, DiffViewMode } from '../types';
import toast from 'react-hot-toast';

export default function DiffPage() {
  const { state, dispatch } = useDiff();
  const { originalFile, modifiedFile, diffResult, isComparing, options } = state;

  // Local UI state for search, navigation, shortcuts
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [_changesOnly, setChangesOnly] = useState(false);
  const [matchIndices, setMatchIndices] = useState<number[]>([]);
  const [currentMatchIdx, setCurrentMatchIdx] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [scrollToIndex, setScrollToIndex] = useState<number | undefined>(undefined);
  const firstVisitRef = useRef(true);

  // Compute hunk positions for navigation
  const hunkStartIndices = useMemo(() => {
    if (!diffResult) return [];
    const indices: number[] = [];
    let lineIdx = 0;
    for (const patch of diffResult.patches) {
      // Find first changed line in this patch
      for (let i = 0; i < patch.lines.length; i++) {
        if (patch.lines[i].type === 'added' || patch.lines[i].type === 'removed') {
          indices.push(lineIdx + i);
          break;
        }
      }
      lineIdx += patch.lines.length;
    }
    return indices;
  }, [diffResult]);

  const [currentHunkIndex, setCurrentHunkIndex] = useState(0);

  // Build flat line list for search
  const flatLines = useMemo(() => {
    if (!diffResult) return [];
    const lines: { content: string; type: string }[] = [];
    for (const patch of diffResult.patches) {
      for (const line of patch.lines) {
        lines.push({ content: line.content, type: line.type });
      }
    }
    return lines;
  }, [diffResult]);

  // Search handler
  const handleSearch = useCallback(
    (query: string, onlyChanges: boolean) => {
      setSearchQuery(query);
      setChangesOnly(onlyChanges);
      if (!query) {
        setMatchIndices([]);
        setCurrentMatchIdx(0);
        return;
      }
      const indices = findMatchingLineIndices(flatLines, query, onlyChanges);
      setMatchIndices(indices);
      setCurrentMatchIdx(0);
      if (indices.length > 0) {
        setScrollToIndex(indices[0]);
      }
    },
    [flatLines]
  );

  const handleNextMatch = useCallback(() => {
    if (matchIndices.length === 0) return;
    const next = (currentMatchIdx + 1) % matchIndices.length;
    setCurrentMatchIdx(next);
    setScrollToIndex(matchIndices[next]);
  }, [matchIndices, currentMatchIdx]);

  const handlePrevMatch = useCallback(() => {
    if (matchIndices.length === 0) return;
    const prev = (currentMatchIdx - 1 + matchIndices.length) % matchIndices.length;
    setCurrentMatchIdx(prev);
    setScrollToIndex(matchIndices[prev]);
  }, [matchIndices, currentMatchIdx]);

  // Hunk navigation
  const handlePrevHunk = useCallback(() => {
    if (hunkStartIndices.length === 0) return;
    const prev = (currentHunkIndex - 1 + hunkStartIndices.length) % hunkStartIndices.length;
    setCurrentHunkIndex(prev);
    setScrollToIndex(hunkStartIndices[prev]);
  }, [hunkStartIndices, currentHunkIndex]);

  const handleNextHunk = useCallback(() => {
    if (hunkStartIndices.length === 0) return;
    const next = (currentHunkIndex + 1) % hunkStartIndices.length;
    setCurrentHunkIndex(next);
    setScrollToIndex(hunkStartIndices[next]);
  }, [hunkStartIndices, currentHunkIndex]);

  // Show first-visit toast
  useEffect(() => {
    if (firstVisitRef.current) {
      firstVisitRef.current = false;
      const hasSeenTip = sessionStorage.getItem('diffz-shortcuts-tip');
      if (!hasSeenTip) {
        setTimeout(() => {
          toast('Press ? for keyboard shortcuts', {
            icon: '⌨️',
            duration: 4000,
          });
          sessionStorage.setItem('diffz-shortcuts-tip', '1');
        }, 2000);
      }
    }
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts(
    [
      {
        key: '?',
        description: 'Toggle keyboard shortcuts',
        handler: () => setShortcutsOpen((o) => !o),
      },
      {
        key: 'Escape',
        description: 'Close dialog/search',
        handler: () => {
          if (searchOpen) setSearchOpen(false);
          else if (shortcutsOpen) setShortcutsOpen(false);
        },
      },
      {
        key: 'f',
        ctrl: true,
        description: 'Search in diff',
        handler: () => diffResult && setSearchOpen(true),
      },
      {
        key: '1',
        ctrl: true,
        description: 'Split view',
        handler: () => handleOptionsChange({ viewMode: 'split' as DiffViewMode }),
      },
      {
        key: '2',
        ctrl: true,
        description: 'Unified view',
        handler: () => handleOptionsChange({ viewMode: 'unified' as DiffViewMode }),
      },
      {
        key: '3',
        ctrl: true,
        description: 'Inline view',
        handler: () => handleOptionsChange({ viewMode: 'inline' as DiffViewMode }),
      },
      {
        key: '4',
        ctrl: true,
        description: 'Monaco view',
        handler: () => handleOptionsChange({ viewMode: 'monaco' as DiffViewMode }),
      },
      {
        key: 'ArrowUp',
        alt: true,
        description: 'Previous hunk',
        handler: handlePrevHunk,
      },
      {
        key: 'ArrowDown',
        alt: true,
        description: 'Next hunk',
        handler: handleNextHunk,
      },
      {
        key: 'W',
        ctrl: true,
        shift: true,
        description: 'Toggle line wrap',
        handler: () => handleOptionsChange({ lineWrap: !options.lineWrap }),
      },
      {
        key: 'E',
        ctrl: true,
        shift: true,
        description: 'Export HTML',
        handler: () => {
          if (diffResult) {
            exportDiffAsHtml(diffResult);
            toast.success('HTML report downloaded!');
          }
        },
      },
    ],
    true
  );

  const handleSetOriginal = useCallback(
    (file: FileData) => dispatch({ type: 'SET_ORIGINAL', payload: file }),
    [dispatch]
  );

  const handleSetModified = useCallback(
    (file: FileData) => dispatch({ type: 'SET_MODIFIED', payload: file }),
    [dispatch]
  );

  const handleCompare = useCallback(() => {
    if (!originalFile || !modifiedFile) {
      toast.error('Please upload both files first');
      return;
    }

    dispatch({ type: 'SET_COMPARING', payload: true });

    setTimeout(() => {
      try {
        const result = computeDiff(originalFile, modifiedFile, options);
        dispatch({ type: 'SET_DIFF_RESULT', payload: result });
        dispatch({
          type: 'ADD_HISTORY',
          payload: {
            id: result.id,
            timestamp: result.timestamp,
            originalName: originalFile.name,
            modifiedName: modifiedFile.name,
            stats: result.stats,
          },
        });
        toast.success('Comparison complete!');
      } catch (err: any) {
        toast.error(err.message || 'Diff computation failed');
        dispatch({ type: 'SET_COMPARING', payload: false });
      }
    }, 50);
  }, [originalFile, modifiedFile, options, dispatch]);

  const handleReset = () => {
    dispatch({ type: 'RESET' });
    setSearchOpen(false);
    setSearchQuery('');
    setMatchIndices([]);
    setCurrentMatchIdx(0);
    setCurrentHunkIndex(0);
    setScrollToIndex(undefined);
  };

  const handleOptionsChange = useCallback(
    (opts: Partial<typeof options>) => {
      dispatch({ type: 'UPDATE_OPTIONS', payload: opts });
      if (originalFile && modifiedFile) {
        const merged = { ...options, ...opts };
        // Only recompute for diff-affecting options, not view-only ones
        const needsRecompute = 'ignoreWhitespace' in opts || 'ignoreCase' in opts || 'contextLines' in opts;
        if (needsRecompute) {
          setTimeout(() => {
            try {
              const result = computeDiff(originalFile, modifiedFile, merged);
              dispatch({ type: 'SET_DIFF_RESULT', payload: result });
            } catch {
              // Silently fail on recompute
            }
          }, 50);
        }
      }
    },
    [dispatch, originalFile, modifiedFile, options]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcuts isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* Page Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-brand-600/20">
          <GitCompareArrows size={24} className="text-brand-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">File Diff</h1>
          <p className="text-sm text-gray-500">Upload two files to compare their differences</p>
        </div>
      </div>

      {/* File Upload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <FileDropzone
          label="Original File"
          file={originalFile}
          onFileLoad={handleSetOriginal}
          onClear={() => dispatch({ type: 'RESET' })}
          side="left"
        />
        <FileDropzone
          label="Modified File"
          file={modifiedFile}
          onFileLoad={handleSetModified}
          onClear={() => dispatch({ type: 'RESET' })}
          side="right"
        />
      </div>

      {/* Compare Button */}
      {originalFile && modifiedFile && !diffResult && (
        <div className="text-center mb-8 animate-fade-in">
          <button
            onClick={handleCompare}
            disabled={isComparing}
            className="btn-primary text-lg px-10 py-3 flex items-center gap-3 mx-auto"
          >
            {isComparing ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Comparing...
              </>
            ) : (
              <>
                <GitCompareArrows size={20} />
                Compare Files
              </>
            )}
          </button>
        </div>
      )}

      {/* Results */}
      {diffResult && (
        <div className="space-y-4 animate-slide-up">
          <StatsBar stats={diffResult.stats} />
          <DiffOptionsPanel options={options} onChange={handleOptionsChange} />
          <DiffToolbar
            result={diffResult}
            onReset={handleReset}
            currentHunk={currentHunkIndex}
            totalHunks={hunkStartIndices.length}
            onPrevHunk={handlePrevHunk}
            onNextHunk={handleNextHunk}
            onToggleSearch={() => setSearchOpen((o) => !o)}
          />
          <DiffViewer
            result={diffResult}
            viewMode={options.viewMode}
            lineWrap={options.lineWrap}
            searchOpen={searchOpen}
            onCloseSearch={() => {
              setSearchOpen(false);
              setSearchQuery('');
              setMatchIndices([]);
              setCurrentMatchIdx(0);
            }}
            searchQuery={searchQuery}
            onSearchQueryChange={handleSearch}
            currentMatch={currentMatchIdx}
            totalMatches={matchIndices.length}
            onNextMatch={handleNextMatch}
            onPrevMatch={handlePrevMatch}
            scrollToIndex={scrollToIndex}
          />
        </div>
      )}
    </div>
  );
}
