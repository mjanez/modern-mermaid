import React, { useState, useEffect } from 'react';
import { GripVertical } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ResizableDividerProps {
  onResize: (leftWidth: number) => void;
  currentWidth?: number;
  defaultWidth?: number;
}

const MIN_WIDTH = 20;
const MAX_WIDTH = 80;

const clampWidth = (value: number): number => Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, value));

const ResizableDivider: React.FC<ResizableDividerProps> = ({
  onResize,
  currentWidth = 30,
  defaultWidth = 30,
}) => {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      const windowWidth = window.innerWidth;
      if (windowWidth <= 0) return;
      const leftWidth = (e.clientX / windowWidth) * 100;
      onResize(clampWidth(leftWidth));
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging, onResize]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 5 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onResize(clampWidth(currentWidth - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      onResize(clampWidth(currentWidth + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onResize(MIN_WIDTH);
    } else if (e.key === 'End') {
      e.preventDefault();
      onResize(MAX_WIDTH);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onResize(defaultWidth);
    }
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-valuenow={Math.round(currentWidth)}
      aria-valuemin={MIN_WIDTH}
      aria-valuemax={MAX_WIDTH}
      aria-label={t.resizePanels}
      tabIndex={0}
      title={t.resizePanels}
      onPointerDown={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDoubleClick={() => onResize(defaultWidth)}
      onKeyDown={handleKeyDown}
      className="hidden md:block relative w-px bg-zinc-950/10 dark:bg-white/[0.08] hover:bg-indigo-500/70 focus-visible:bg-indigo-500 focus-visible:outline-none cursor-ew-resize touch-none transition-colors duration-150 group z-20"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 pointer-events-none">
        <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-md p-1 border border-zinc-950/10 dark:border-white/10 shadow-[0_2px_8px_rgba(0,0,0,0.16)]">
          <GripVertical className="w-3.5 h-3.5" strokeWidth={1.5} />
        </div>
      </div>

      {/* Extended drag hit area */}
      <div className="absolute inset-y-0 -left-2 -right-2" />
    </div>
  );
};

export default ResizableDivider;
