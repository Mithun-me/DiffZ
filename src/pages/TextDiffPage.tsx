import { useState, useCallback, useMemo } from 'react';
import { FileText, GitCompareArrows, Loader2, Trash2 } from 'lucide-react';
import { computeDiff } from '../utils/diffEngine';
import StatsBar from '../components/common/StatsBar';
import DiffOptionsPanel from '../components/common/DiffOptionsPanel';
import DiffViewer from '../components/diff/DiffViewer';
import DiffToolbar from '../components/diff/DiffToolbar';
import KeyboardShortcuts from '../components/common/KeyboardShortcuts';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { findMatchingLineIndices } from '../utils/searchHighlight';
import { exportDiffAsHtml } from '../utils/htmlExporter';
import type { DiffResult, DiffOptions, DiffViewMode, FileData } from '../types';
import toast from 'react-hot-toast';

export default function TextDiffPage() {
  const [originalText, setOriginalText] = useState('');
  const [modifiedText, setModifiedText] = useState('');
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [options, setOptions] = useState<DiffOptions>({
    ignoreWhitespace: false,
    ignoreCase: false,
    contextLines: 3,
    viewMode: 'monaco',
    lineWrap: false,
  });

  // Search & Navigation state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [_changesOnly, setChangesOnly] = useState(false);
  const [matchIndices, setMatchIndices] = useState<number[]>([]);
  const [currentMatchIdx, setCurrentMatchIdx] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [scrollToIndex, setScrollToIndex] = useState<number | undefined>(undefined);
  const [currentHunkIndex, setCurrentHunkIndex] = useState(0);

  // Compute hunk positions
  const hunkStartIndices = useMemo(() => {
    if (!diffResult) return [];
    const indices: number[] = [];
    let lineIdx = 0;
    for (const patch of diffResult.patches) {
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
      if (indices.length > 0) setScrollToIndex(indices[0]);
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

  const handleOptionsChange = useCallback(
    (opts: Partial<DiffOptions>) => {
      const merged = { ...options, ...opts };
      setOptions(merged);

      const needsRecompute = 'ignoreWhitespace' in opts || 'ignoreCase' in opts || 'contextLines' in opts;
      if (needsRecompute && diffResult && originalText && modifiedText) {
        setTimeout(() => {
          try {
            const original: FileData = {
              name: 'original.txt',
              content: originalText,
              size: new Blob([originalText]).size,
              type: 'text/plain',
              lastModified: Date.now(),
              language: 'plaintext',
            };
            const modified: FileData = {
              name: 'modified.txt',
              content: modifiedText,
              size: new Blob([modifiedText]).size,
              type: 'text/plain',
              lastModified: Date.now(),
              language: 'plaintext',
            };
            setDiffResult(computeDiff(original, modified, merged));
          } catch {
            // silent
          }
        }, 50);
      }
    },
    [options, diffResult, originalText, modifiedText]
  );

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

  const handleCompare = useCallback(() => {
    if (!originalText.trim() && !modifiedText.trim()) {
      toast.error('Please enter some text in both editors');
      return;
    }

    setIsComparing(true);

    setTimeout(() => {
      try {
        const original: FileData = {
          name: 'original.txt',
          content: originalText,
          size: new Blob([originalText]).size,
          type: 'text/plain',
          lastModified: Date.now(),
          language: 'plaintext',
        };
        const modified: FileData = {
          name: 'modified.txt',
          content: modifiedText,
          size: new Blob([modifiedText]).size,
          type: 'text/plain',
          lastModified: Date.now(),
          language: 'plaintext',
        };

        const result = computeDiff(original, modified, options);
        setDiffResult(result);
        toast.success('Comparison complete!');
      } catch (err: any) {
        toast.error(err.message || 'Failed to compare');
      } finally {
        setIsComparing(false);
      }
    }, 50);
  }, [originalText, modifiedText, options]);

  const handleReset = () => {
    setOriginalText('');
    setModifiedText('');
    setDiffResult(null);
    setSearchOpen(false);
    setSearchQuery('');
    setMatchIndices([]);
    setCurrentMatchIdx(0);
    setCurrentHunkIndex(0);
    setScrollToIndex(undefined);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcuts isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-purple-600/20">
          <FileText size={24} className="text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Text Diff</h1>
          <p className="text-sm text-gray-500">Paste text directly to compare differences</p>
        </div>
      </div>

      {/* Text Editors */}
      {!diffResult && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  Original Text
                </label>
                {originalText && (
                  <button
                    onClick={() => setOriginalText('')}
                    className="text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <textarea
                value={originalText}
                onChange={(e) => setOriginalText(e.target.value)}
                placeholder="Paste your original text here..."
                className="w-full h-64 input-base font-mono text-sm resize-none"
              />
              <p className="text-xs text-gray-600">
                {originalText.split('\n').length} lines • {new Blob([originalText]).size} bytes
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-purple-400">
                  Modified Text
                </label>
                {modifiedText && (
                  <button
                    onClick={() => setModifiedText('')}
                    className="text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <textarea
                value={modifiedText}
                onChange={(e) => setModifiedText(e.target.value)}
                placeholder="Paste your modified text here..."
                className="w-full h-64 input-base font-mono text-sm resize-none"
              />
              <p className="text-xs text-gray-600">
                {modifiedText.split('\n').length} lines • {new Blob([modifiedText]).size} bytes
              </p>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={handleCompare}
              disabled={isComparing || (!originalText.trim() && !modifiedText.trim())}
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
                  Compare Text
                </>
              )}
            </button>
          </div>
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
