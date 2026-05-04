import { ChevronUp, ChevronDown } from 'lucide-react';

interface ChangeNavigatorProps {
  currentHunk: number;
  totalHunks: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function ChangeNavigator({
  currentHunk,
  totalHunks,
  onPrev,
  onNext,
}: ChangeNavigatorProps) {
  if (totalHunks === 0) return null;

  return (
    <div className="flex items-center gap-1.5 bg-gray-800 rounded-lg px-2 py-1">
      <button
        onClick={onPrev}
        disabled={totalHunks === 0}
        className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        title="Previous change (Alt+↑)"
        aria-label="Previous change"
      >
        <ChevronUp size={16} />
      </button>

      <span className="text-xs text-gray-400 font-mono min-w-[70px] text-center select-none">
        {totalHunks > 0 ? (
          <>
            <span className="text-gray-200 font-semibold">{currentHunk + 1}</span>
            <span className="text-gray-600"> of </span>
            <span className="text-gray-200 font-semibold">{totalHunks}</span>
          </>
        ) : (
          'No changes'
        )}
      </span>

      <button
        onClick={onNext}
        disabled={totalHunks === 0}
        className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        title="Next change (Alt+↓)"
        aria-label="Next change"
      >
        <ChevronDown size={16} />
      </button>
    </div>
  );
}
