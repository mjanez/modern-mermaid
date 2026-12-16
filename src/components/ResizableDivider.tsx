import React, { useState, useEffect } from 'react';
import { GripVertical } from 'lucide-react';

interface ResizableDividerProps {
  onResize: (leftWidth: number) => void;
}

const ResizableDivider: React.FC<ResizableDividerProps> = ({ onResize }) => {
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      // 计算左侧面板的宽度百分比
      const windowWidth = window.innerWidth;
      const leftWidth = (e.clientX / windowWidth) * 100;
      
      // 限制在 20% 到 80% 之间
      const clampedWidth = Math.max(20, Math.min(80, leftWidth));
      onResize(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging, onResize]);

  return (
    <div
      className="hidden md:block relative w-px bg-zinc-950/10 dark:bg-white/[0.08] hover:bg-indigo-500/60 cursor-ew-resize transition-colors duration-150 group z-20"
      onMouseDown={() => setIsDragging(true)}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
        <div className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-md p-1 border border-zinc-950/10 dark:border-white/10 shadow-sm">
          <GripVertical className="w-3.5 h-3.5" strokeWidth={1.5} />
        </div>
      </div>
      
      {/* Extended drag hit area */}
      <div className="absolute inset-y-0 -left-2 -right-2" />
    </div>
  );
};

export default ResizableDivider;

