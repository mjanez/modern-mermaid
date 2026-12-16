import React, { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface AnnotationColorPickerProps {
  position: { x: number; y: number };
  currentColor: string;
  onSelectColor: (color: string) => void;
  onClose?: () => void;
}

const AnnotationColorPicker: React.FC<AnnotationColorPickerProps> = ({
  position,
  currentColor,
  onSelectColor,
  onClose,
}) => {
  const { t } = useLanguage();
  const [customColor, setCustomColor] = useState(currentColor);

  const handleSelectColor = (color: string) => {
    onSelectColor(color);
    onClose?.();
  };

  // 常用标注颜色
  const presetColors = [
    { value: '#ec6f6f', name: t.red || '红色' },
    { value: '#f99157', name: t.orange || '橙色' },
    { value: '#f9c74f', name: t.yellow || '黄色' },
    { value: '#22C55E', name: t.green || '绿色' },
    { value: '#5c9ee6', name: t.blue || '蓝色' },
    { value: '#b56fbe', name: t.purple || '紫色' },
    { value: '#f8c1b0', name: t.pink || '粉色' },
    { value: '#c2c2c2', name: t.gray || '灰色' },
  ];

  return (
    <>
      {/* 遮罩层 */}
      <div className="fixed inset-0 z-[200]" onClick={() => onClose?.()} />
      
      {/* 颜色选择器 */}
      <div
        className="fixed z-[210] bg-white dark:bg-[#21232c] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)] border border-zinc-950/10 dark:border-white/[0.09] p-3 min-w-[220px] animate-scale-in"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'translate(-50%, -10px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 mb-3">
          <Palette className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {t.changeNodeColor || '修改颜色'}
          </h3>
        </div>

        {/* 预设颜色 */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          {presetColors.map((color) => (
            <button
              key={color.value}
              onClick={() => handleSelectColor(color.value)}
              className={`w-8 h-8 rounded-lg border transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 cursor-pointer ${
                currentColor === color.value 
                  ? 'border-zinc-900 dark:border-zinc-100 ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-[#19191b]' 
                  : 'border-zinc-950/10 dark:border-white/15'
              }`}
              style={{ backgroundColor: color.value }}
              title={color.name}
              aria-label={color.name}
            />
          ))}
        </div>

        {/* 自定义颜色 */}
        <div className="flex gap-2">
          <input
            type="color"
            value={customColor}
            onChange={(e) => setCustomColor(e.target.value)}
            className="w-9 h-8 rounded-lg border border-zinc-950/10 dark:border-white/10 bg-transparent cursor-pointer"
            aria-label={t.customColor || 'Custom color'}
          />
          <input
            type="text"
            value={customColor}
            onChange={(e) => setCustomColor(e.target.value)}
            className="flex-1 h-8 px-2 text-sm font-mono bg-white dark:bg-[#141415] text-zinc-900 dark:text-zinc-100 border border-zinc-950/10 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            placeholder="#3b82f6"
          />
          <button
            onClick={() => handleSelectColor(customColor)}
            aria-label={t.apply || 'Apply'}
            className="h-8 w-8 inline-flex items-center justify-center bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          >
            <Check className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </>
  );
};

export default AnnotationColorPicker;

