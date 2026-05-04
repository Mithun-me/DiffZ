import { Clock, Trash2, FileText, Plus, Minus, ArrowLeftRight } from 'lucide-react';
import { useDiff } from '../context/DiffContext';
import { formatTimestamp } from '../utils/fileHelpers';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const { state, dispatch } = useDiff();
  const { history } = state;

  const handleClearHistory = () => {
    dispatch({ type: 'CLEAR_HISTORY' });
    toast.success('History cleared');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-600/20">
            <Clock size={24} className="text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Comparison History</h1>
            <p className="text-sm text-gray-500">
              {history.length} comparison{history.length !== 1 ? 's' : ''} recorded
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="btn-ghost text-sm text-red-400 hover:text-red-300 flex items-center gap-2"
          >
            <Trash2 size={14} />
            Clear All
          </button>
        )}
      </div>

      {/* History List */}
      {history.length === 0 ? (
        <div className="card p-12 text-center">
          <Clock size={48} className="mx-auto text-gray-700 mb-4" />
          <h3 className="text-lg font-semibold text-gray-400 mb-2">No history yet</h3>
          <p className="text-sm text-gray-600">
            Your file comparisons will appear here. Start by comparing some files!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <div key={entry.id} className="card-hover p-4 animate-fade-in">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-gray-800 text-gray-400">
                  <FileText size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-blue-400 truncate">
                      {entry.originalName}
                    </span>
                    <ArrowLeftRight size={12} className="text-gray-600 flex-shrink-0" />
                    <span className="text-sm font-medium text-purple-400 truncate">
                      {entry.modifiedName}
                    </span>
                  </div>

                  <p className="text-xs text-gray-600 mb-2">
                    {formatTimestamp(entry.timestamp)}
                  </p>

                  <div className="flex items-center gap-3">
                    <span className="badge-success flex items-center gap-1">
                      <Plus size={10} />
                      {entry.stats.additions}
                    </span>
                    <span className="badge-danger flex items-center gap-1">
                      <Minus size={10} />
                      {entry.stats.deletions}
                    </span>
                    <span className="badge-info">
                      {entry.stats.similarity}% similar
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
