import { useState, useCallback, useEffect, useRef } from 'react';
import { Search, X, ChevronUp, ChevronDown, Filter } from 'lucide-react';

interface DiffSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string, changesOnly: boolean) => void;
  onNextMatch: () => void;
  onPrevMatch: () => void;
  currentMatch: number;
  totalMatches: number;
}

export default function DiffSearch({
  isOpen,
  onClose,
  onSearch,
  onNextMatch,
  onPrevMatch,
  currentMatch,
  totalMatches,
}: DiffSearchProps) {
  const [query, setQuery] = useState('');
  const [changesOnly, setChangesOnly] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Small delay to avoid capturing the Ctrl+F keystroke in the input
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const handleChange = useCallback(
    (value: string) => {
      setQuery(value);
      onSearch(value, changesOnly);
    },
    [onSearch, changesOnly]
  );

  const toggleChangesOnly = useCallback(() => {
    const next = !changesOnly;
    setChangesOnly(next);
    onSearch(query, next);
  }, [changesOnly, onSearch, query]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          onPrevMatch();
        } else {
          onNextMatch();
        }
      }
    },
    [onClose, onNextMatch, onPrevMatch]
  );

  if (!isOpen) return null;

  return (
    <div className="absolute top-2 right-4 z-50 animate-slide-in-right">
      <div className="flex items-center gap-1.5 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 shadow-2xl">
        <Search size={14} className="text-gray-500 flex-shrink-0" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search in diff..."
          className="bg-transparent text-sm text-gray-200 placeholder:text-gray-600 outline-none w-48 font-mono"
          spellCheck={false}
        />

        {/* Match count */}
        {query && (
          <span className="text-xs text-gray-500 font-mono min-w-[50px] text-center flex-shrink-0">
            {totalMatches > 0 ? (
              <>
                {currentMatch + 1}/{totalMatches}
              </>
            ) : (
              'No results'
            )}
          </span>
        )}

        {/* Changes only filter */}
        <button
          onClick={toggleChangesOnly}
          className={`p-1 rounded transition-colors flex-shrink-0 ${
            changesOnly
              ? 'bg-brand-600/30 text-brand-400'
              : 'text-gray-500 hover:text-gray-300'
          }`}
          title="Search only in changes"
          aria-label="Filter changes only"
        >
          <Filter size={14} />
        </button>

        {/* Prev/Next */}
        <button
          onClick={onPrevMatch}
          disabled={totalMatches === 0}
          className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-40 flex-shrink-0"
          title="Previous match (Shift+Enter)"
          aria-label="Previous match"
        >
          <ChevronUp size={14} />
        </button>
        <button
          onClick={onNextMatch}
          disabled={totalMatches === 0}
          className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-40 flex-shrink-0"
          title="Next match (Enter)"
          aria-label="Next match"
        >
          <ChevronDown size={14} />
        </button>

        {/* Close */}
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors flex-shrink-0"
          title="Close (Esc)"
          aria-label="Close search"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
