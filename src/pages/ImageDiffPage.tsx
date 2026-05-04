import { useState, useRef, useCallback } from 'react';
import { Image as ImageIcon, Upload, X, Columns, Layers, SlidersHorizontal } from 'lucide-react';
import { readFileAsDataURL } from '../utils/fileHelpers';
import toast from 'react-hot-toast';

type ImageDiffMode = 'side-by-side' | 'overlay' | 'slider';

export default function ImageDiffPage() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [modifiedImage, setModifiedImage] = useState<string | null>(null);
  const [originalName, setOriginalName] = useState('');
  const [modifiedName, setModifiedName] = useState('');
  const [mode, setMode] = useState<ImageDiffMode>('side-by-side');
  const [sliderPos, setSliderPos] = useState(50);
  const [overlayOpacity, setOverlayOpacity] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleFileUpload = useCallback(
    async (file: File, side: 'original' | 'modified') => {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      try {
        const dataUrl = await readFileAsDataURL(file);
        if (side === 'original') {
          setOriginalImage(dataUrl);
          setOriginalName(file.name);
        } else {
          setModifiedImage(dataUrl);
          setModifiedName(file.name);
        }
        toast.success(`Loaded "${file.name}"`);
      } catch (err: any) {
        toast.error(err.message);
      }
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent, side: 'original' | 'modified') => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFileUpload(file, side);
    },
    [handleFileUpload]
  );

  const handleSliderMove = useCallback(
    (e: React.MouseEvent) => {
      if (!sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      setSliderPos((x / rect.width) * 100);
    },
    []
  );

  const modes = [
    { mode: 'side-by-side' as const, icon: <Columns size={16} />, label: 'Side by Side' },
    { mode: 'overlay' as const, icon: <Layers size={16} />, label: 'Overlay' },
    { mode: 'slider' as const, icon: <SlidersHorizontal size={16} />, label: 'Slider' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-lg bg-orange-600/20">
          <ImageIcon size={24} className="text-orange-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Image Diff</h1>
          <p className="text-sm text-gray-500">Compare images visually with multiple modes</p>
        </div>
      </div>

      {/* Upload Area */}
      {(!originalImage || !modifiedImage) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {[
            { side: 'original' as const, label: 'Original Image', img: originalImage, name: originalName, color: 'blue' },
            { side: 'modified' as const, label: 'Modified Image', img: modifiedImage, name: modifiedName, color: 'purple' },
          ].map(({ side, label, img, name, color }) => (
            <div key={side}>
              {img ? (
                <div className="card p-4 animate-fade-in">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold uppercase tracking-wider text-${color}-400`}>
                      {label}
                    </span>
                    <button
                      onClick={() => {
                        if (side === 'original') { setOriginalImage(null); setOriginalName(''); }
                        else { setModifiedImage(null); setModifiedName(''); }
                      }}
                      className="p-1 hover:bg-gray-800 rounded text-gray-500 hover:text-gray-300"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <img src={img} alt={name} className="w-full h-48 object-contain rounded-lg bg-gray-800" />
                  <p className="text-xs text-gray-500 mt-2">{name}</p>
                </div>
              ) : (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, side)}
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) handleFileUpload(file, side);
                    };
                    input.click();
                  }}
                  className="card p-8 text-center cursor-pointer border-dashed border-2 border-gray-800 hover:border-gray-700 hover:bg-gray-900/30 transition-all"
                >
                  <Upload size={24} className="mx-auto text-gray-500 mb-3" />
                  <p className={`text-sm font-semibold uppercase tracking-wider text-${color}-400 mb-1`}>
                    {label}
                  </p>
                  <p className="text-xs text-gray-500">Drag & drop or click to upload</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Comparison View */}
      {originalImage && modifiedImage && (
        <div className="space-y-4 animate-slide-up">
          {/* Mode Selector */}
          <div className="card p-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center bg-gray-800 rounded-lg p-1 gap-0.5">
              {modes.map(({ mode: m, icon, label }) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    mode === m
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            {mode === 'overlay' && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">Opacity:</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                  className="w-32 accent-brand-500"
                />
                <span className="text-xs text-gray-400">{overlayOpacity}%</span>
              </div>
            )}

            <button
              onClick={() => {
                setOriginalImage(null);
                setModifiedImage(null);
                setOriginalName('');
                setModifiedName('');
              }}
              className="ml-auto btn-ghost text-sm text-red-400 hover:text-red-300"
            >
              Reset
            </button>
          </div>

          {/* View */}
          <div className="card overflow-hidden">
            {mode === 'side-by-side' && (
              <div className="grid grid-cols-2 divide-x divide-gray-800">
                <div className="p-4">
                  <p className="text-xs font-semibold text-blue-400 mb-2 uppercase tracking-wider">Original</p>
                  <img src={originalImage} alt="Original" className="w-full object-contain rounded-lg bg-gray-800 max-h-[60vh]" />
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-purple-400 mb-2 uppercase tracking-wider">Modified</p>
                  <img src={modifiedImage} alt="Modified" className="w-full object-contain rounded-lg bg-gray-800 max-h-[60vh]" />
                </div>
              </div>
            )}

            {mode === 'overlay' && (
              <div className="relative p-4">
                <img src={originalImage} alt="Original" className="w-full object-contain rounded-lg max-h-[60vh]" />
                <img
                  src={modifiedImage}
                  alt="Modified"
                  className="absolute inset-4 w-[calc(100%-2rem)] object-contain rounded-lg max-h-[60vh]"
                  style={{ opacity: overlayOpacity / 100 }}
                />
              </div>
            )}

            {mode === 'slider' && (
              <div
                ref={sliderRef}
                className="relative cursor-col-resize select-none p-4"
                onMouseMove={handleSliderMove}
              >
                <div className="relative overflow-hidden rounded-lg">
                  <img src={modifiedImage} alt="Modified" className="w-full object-contain max-h-[60vh]" />
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${sliderPos}%` }}
                  >
                    <img
                      src={originalImage}
                      alt="Original"
                      className="w-full object-contain max-h-[60vh]"
                      style={{ width: `${100 / (sliderPos / 100)}%`, maxWidth: 'none' }}
                    />
                  </div>
                  {/* Slider line */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                      <SlidersHorizontal size={14} className="text-gray-900" />
                    </div>
                  </div>
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-500">
                  <span>← Original</span>
                  <span>Modified →</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
