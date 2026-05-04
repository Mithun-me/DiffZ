import { Download, Copy, RotateCcw, Share2, FileCode2, Search } from 'lucide-react';
import type { DiffResult } from '../../types';
import { downloadAsFile } from '../../utils/fileHelpers';
import { exportDiffAsHtml } from '../../utils/htmlExporter';
import ChangeNavigator from './ChangeNavigator';
import toast from 'react-hot-toast';

interface DiffToolbarProps {
  result: DiffResult;
  onReset: () => void;
  currentHunk: number;
  totalHunks: number;
  onPrevHunk: () => void;
  onNextHunk: () => void;
  onToggleSearch: () => void;
}

export default function DiffToolbar({
  result,
  onReset,
  currentHunk,
  totalHunks,
  onPrevHunk,
  onNextHunk,
  onToggleSearch,
}: DiffToolbarProps) {
  const handleCopyDiff = async () => {
    try {
      await navigator.clipboard.writeText(result.unifiedDiff);
      toast.success('Diff copied to clipboard!');
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleDownloadDiff = () => {
    const filename = `diff_${result.original.name}_vs_${result.modified.name}.patch`;
    downloadAsFile(result.unifiedDiff, filename);
    toast.success('Diff file downloaded!');
  };

  const handleDownloadMerged = () => {
    downloadAsFile(result.modified.content, `merged_${result.modified.name}`);
    toast.success('Merged file downloaded!');
  };

  const handleExportHtml = () => {
    try {
      exportDiffAsHtml(result);
      toast.success('HTML report downloaded!');
    } catch {
      toast.error('Failed to export HTML');
    }
  };

  const handleShare = async () => {
    try {
      const data = btoa(encodeURIComponent(result.unifiedDiff));
      const url = `${window.location.origin}/diff?shared=${data.slice(0, 100)}`;
      await navigator.clipboard.writeText(url);
      toast.success('Share link copied! (Note: full sharing requires backend)');
    } catch {
      toast.error('Failed to create share link');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Change Navigator */}
      <ChangeNavigator
        currentHunk={currentHunk}
        totalHunks={totalHunks}
        onPrev={onPrevHunk}
        onNext={onNextHunk}
      />

      <div className="w-px h-6 bg-gray-700 mx-1 hidden sm:block" />

      {/* Search button */}
      <button
        onClick={onToggleSearch}
        className="btn-ghost text-sm flex items-center gap-2"
        title="Search in diff (Ctrl+F)"
      >
        <Search size={14} />
        <span className="hidden sm:inline">Search</span>
      </button>

      <button onClick={handleCopyDiff} className="btn-secondary text-sm flex items-center gap-2">
        <Copy size={14} />
        <span className="hidden sm:inline">Copy Diff</span>
      </button>
      <button onClick={handleDownloadDiff} className="btn-secondary text-sm flex items-center gap-2">
        <Download size={14} />
        <span className="hidden sm:inline">Download Patch</span>
      </button>
      <button onClick={handleDownloadMerged} className="btn-secondary text-sm flex items-center gap-2">
        <Download size={14} />
        <span className="hidden sm:inline">Download Modified</span>
      </button>
      <button onClick={handleExportHtml} className="btn-secondary text-sm flex items-center gap-2">
        <FileCode2 size={14} />
        <span className="hidden sm:inline">Export HTML</span>
      </button>
      <button onClick={handleShare} className="btn-ghost text-sm flex items-center gap-2">
        <Share2 size={14} />
        <span className="hidden sm:inline">Share</span>
      </button>
      <div className="flex-1" />
      <button onClick={onReset} className="btn-ghost text-sm flex items-center gap-2 text-red-400 hover:text-red-300">
        <RotateCcw size={14} />
        Start Over
      </button>
    </div>
  );
}
