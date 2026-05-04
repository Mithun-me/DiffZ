import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X } from 'lucide-react';
import type { FileData } from '../../types';
import { readFileAsText, formatFileSize, detectLanguage } from '../../utils/fileHelpers';
import toast from 'react-hot-toast';

interface FileDropzoneProps {
  label: string;
  file: FileData | null;
  onFileLoad: (file: FileData) => void;
  onClear: () => void;
  accept?: Record<string, string[]>;
  side?: 'left' | 'right';
}

export default function FileDropzone({
  label,
  file,
  onFileLoad,
  onClear,
  accept,
  side = 'left',
}: FileDropzoneProps) {
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const f = acceptedFiles[0];
      if (!f) return;

      try {
        const fileData = await readFileAsText(f);
        onFileLoad(fileData);
        toast.success(`Loaded "${f.name}" successfully`);
      } catch (err: any) {
        toast.error(err.message || 'Failed to read file');
      }
    },
    [onFileLoad]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple: false,
    maxSize: 10 * 1024 * 1024,
  });

  const borderColor = side === 'left' ? 'border-blue-500/50' : 'border-purple-500/50';
  const activeBg = side === 'left' ? 'bg-blue-500/5' : 'bg-purple-500/5';
  const accentColor = side === 'left' ? 'text-blue-400' : 'text-purple-400';

  if (file) {
    return (
      <div className="card p-4 animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-semibold uppercase tracking-wider ${accentColor}`}>
            {label}
          </span>
          <button
            onClick={onClear}
            className="p-1 hover:bg-gray-800 rounded transition-colors text-gray-500 hover:text-gray-300"
            aria-label="Remove file"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-gray-800 ${accentColor}`}>
            <FileText size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">{file.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatFileSize(file.size)} • {file.language || 'plaintext'} •{' '}
              {file.content.split('\n').length} lines
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`card p-8 text-center cursor-pointer transition-all duration-300 ${
        isDragActive
          ? `${borderColor} ${activeBg} border-dashed border-2 scale-[1.02]`
          : 'border-dashed border-2 border-gray-800 hover:border-gray-700 hover:bg-gray-900/30'
      }`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-3">
        <div
          className={`p-3 rounded-full ${
            isDragActive ? activeBg : 'bg-gray-800/50'
          } transition-colors`}
        >
          <Upload
            size={24}
            className={isDragActive ? accentColor : 'text-gray-500'}
          />
        </div>
        <div>
          <p className={`text-sm font-semibold uppercase tracking-wider mb-2 ${accentColor}`}>
            {label}
          </p>
          <p className="text-sm text-gray-400">
            {isDragActive ? 'Drop your file here...' : 'Drag & drop a file, or click to browse'}
          </p>
          <p className="text-xs text-gray-600 mt-1">Max 10MB • Text &amp; PDF files supported</p>
        </div>
      </div>
    </div>
  );
}
