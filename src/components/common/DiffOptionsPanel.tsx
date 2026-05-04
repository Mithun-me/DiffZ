import { Settings2, Columns, AlignJustify, Code2, Braces, WrapText } from 'lucide-react';
import type { DiffOptions, DiffViewMode } from '../../types';

interface DiffOptionsPanelProps {
  options: DiffOptions;
  onChange: (options: Partial<DiffOptions>) => void;
}

export default function DiffOptionsPanel({ options, onChange }: DiffOptionsPanelProps) {
  const viewModes: { mode: DiffViewMode; icon: React.ReactNode; label: string; shortcut: string }[] = [
    { mode: 'split', icon: <Columns size={16} />, label: 'Split', shortcut: 'Ctrl+1' },
    { mode: 'unified', icon: <AlignJustify size={16} />, label: 'Unified', shortcut: 'Ctrl+2' },
    { mode: 'inline', icon: <Code2 size={16} />, label: 'Inline', shortcut: 'Ctrl+3' },
    { mode: 'monaco', icon: <Braces size={16} />, label: 'Monaco', shortcut: 'Ctrl+4' },
  ];

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Settings2 size={16} className="text-gray-400" />
        <span className="text-sm font-medium text-gray-300">Diff Options</span>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {/* View Mode Toggle */}
        <div className="flex items-center bg-gray-800 rounded-lg p-1 gap-0.5">
          {viewModes.map(({ mode, icon, label, shortcut }) => (
            <button
              key={mode}
              onClick={() => onChange({ viewMode: mode })}
              title={shortcut}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                options.viewMode === mode
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>

        {/* Line Wrap Toggle */}
        <button
          onClick={() => onChange({ lineWrap: !options.lineWrap })}
          title="Toggle line wrapping (Ctrl+Shift+W)"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            options.lineWrap
              ? 'bg-brand-600/20 text-brand-400 border border-brand-500/30'
              : 'bg-gray-800 text-gray-400 hover:text-gray-200 border border-transparent'
          }`}
        >
          <WrapText size={14} />
          Wrap
        </button>

        {/* Toggles */}
        <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer hover:text-gray-300 transition-colors">
          <input
            type="checkbox"
            checked={options.ignoreWhitespace}
            onChange={(e) => onChange({ ignoreWhitespace: e.target.checked })}
            className="rounded border-gray-600 bg-gray-800 text-brand-500 focus:ring-brand-500/50"
          />
          Ignore whitespace
        </label>

        <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer hover:text-gray-300 transition-colors">
          <input
            type="checkbox"
            checked={options.ignoreCase}
            onChange={(e) => onChange({ ignoreCase: e.target.checked })}
            className="rounded border-gray-600 bg-gray-800 text-brand-500 focus:ring-brand-500/50"
          />
          Ignore case
        </label>

        {/* Context Lines */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Context:</span>
          <select
            value={options.contextLines}
            onChange={(e) => onChange({ contextLines: Number(e.target.value) })}
            className="bg-gray-800 border border-gray-700 rounded-md px-2 py-1 text-xs text-gray-300 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            {[0, 1, 3, 5, 10, 999].map((n) => (
              <option key={n} value={n}>
                {n === 999 ? 'All' : `${n} lines`}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
