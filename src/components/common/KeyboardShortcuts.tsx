import { X, Keyboard } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface KeyboardShortcutsProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutGroup {
  title: string;
  shortcuts: { keys: string; description: string }[];
}

const shortcutGroups: ShortcutGroup[] = [
  {
    title: 'Navigation',
    shortcuts: [
      { keys: 'Alt + ↑', description: 'Previous change (hunk)' },
      { keys: 'Alt + ↓', description: 'Next change (hunk)' },
    ],
  },
  {
    title: 'View Modes',
    shortcuts: [
      { keys: 'Ctrl + 1', description: 'Split view' },
      { keys: 'Ctrl + 2', description: 'Unified view' },
      { keys: 'Ctrl + 3', description: 'Inline view' },
      { keys: 'Ctrl + 4', description: 'Monaco editor view' },
    ],
  },
  {
    title: 'Search & Tools',
    shortcuts: [
      { keys: 'Ctrl + F', description: 'Search within diff' },
      { keys: 'Ctrl + Shift + E', description: 'Export as HTML' },
      { keys: 'Ctrl + Shift + W', description: 'Toggle line wrap' },
    ],
  },
  {
    title: 'General',
    shortcuts: [
      { keys: '?', description: 'Show keyboard shortcuts' },
      { keys: 'Esc', description: 'Close dialog / search' },
    ],
  },
];

export default function KeyboardShortcuts({ isOpen, onClose }: KeyboardShortcutsProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-brand-600/20">
              <Keyboard size={20} className="text-brand-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Keyboard Shortcuts</h2>
              <p className="text-xs text-gray-500">Quick actions for power users</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 max-h-[60vh] overflow-y-auto space-y-5">
          {shortcutGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.shortcuts.map((s) => (
                  <div
                    key={s.keys}
                    className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-gray-800/50 transition-colors"
                  >
                    <span className="text-sm text-gray-300">{s.description}</span>
                    <kbd className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-800 border border-gray-700 rounded-md text-xs font-mono text-gray-400">
                      {s.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-800 bg-gray-900/50">
          <p className="text-xs text-gray-600 text-center">
            Press <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-gray-400 font-mono">?</kbd> anytime to toggle this dialog
          </p>
        </div>
      </div>
    </div>
  );
}
