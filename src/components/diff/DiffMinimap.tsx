import { useMemo, useRef, useCallback, useEffect, useState } from 'react';
import type { DiffResult } from '../../types';

interface DiffMinimapProps {
  result: DiffResult;
  totalLines: number;
  visibleStart: number;
  visibleEnd: number;
  onClickLine: (lineIndex: number) => void;
}

const MINIMAP_WIDTH = 20;

export default function DiffMinimap({
  result,
  totalLines,
  visibleStart,
  visibleEnd,
  onClickLine,
}: DiffMinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState(500);

  // Build a flat color map: each entry corresponds to a line
  const lineColors = useMemo(() => {
    const colors: ('added' | 'removed' | 'unchanged')[] = [];
    for (const patch of result.patches) {
      for (const line of patch.lines) {
        if (line.type === 'added') colors.push('added');
        else if (line.type === 'removed') colors.push('removed');
        else colors.push('unchanged');
      }
    }
    // Pad to totalLines if needed
    while (colors.length < totalLines) {
      colors.push('unchanged');
    }
    return colors;
  }, [result, totalLines]);

  // Observe container resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Draw the minimap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const height = containerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = MINIMAP_WIDTH * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${MINIMAP_WIDTH}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // Clear
    ctx.fillStyle = '#111827'; // gray-900
    ctx.fillRect(0, 0, MINIMAP_WIDTH, height);

    if (totalLines === 0) return;

    const pixelsPerLine = height / totalLines;

    // Draw each line
    for (let i = 0; i < lineColors.length; i++) {
      const color = lineColors[i];
      if (color === 'unchanged') continue;

      const y = Math.floor(i * pixelsPerLine);
      const h = Math.max(1, Math.ceil(pixelsPerLine));

      if (color === 'added') {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.7)'; // green-500
      } else if (color === 'removed') {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.7)'; // red-500
      }
      ctx.fillRect(0, y, MINIMAP_WIDTH, h);
    }

    // Draw viewport indicator
    const vpTop = Math.floor((visibleStart / totalLines) * height);
    const vpHeight = Math.max(
      10,
      Math.ceil(((visibleEnd - visibleStart) / totalLines) * height)
    );
    ctx.fillStyle = 'rgba(99, 102, 241, 0.25)'; // brand-500 with low opacity
    ctx.fillRect(0, vpTop, MINIMAP_WIDTH, vpHeight);
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, vpTop + 0.5, MINIMAP_WIDTH - 1, vpHeight - 1);
  }, [lineColors, totalLines, visibleStart, visibleEnd, containerHeight]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || totalLines === 0) return;
      const y = e.clientY - rect.top;
      const ratio = y / rect.height;
      const lineIndex = Math.floor(ratio * totalLines);
      onClickLine(Math.max(0, Math.min(lineIndex, totalLines - 1)));
    },
    [totalLines, onClickLine]
  );

  return (
    <div
      ref={containerRef}
      className="flex-shrink-0 bg-gray-900 border-l border-gray-800 cursor-pointer"
      style={{ width: MINIMAP_WIDTH }}
      title="Click to jump to that section"
    >
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="block"
      />
    </div>
  );
}
