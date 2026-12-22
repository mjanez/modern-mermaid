import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ColorPickerProps {
  position: { x: number; y: number };
  onClose: () => void;
  onSelectColor: (color: string) => void;
  nodeId: string;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ position, onClose, onSelectColor, nodeId }) => {
  const { t } = useLanguage();
  const [customColor, setCustomColor] = useState('#3b82f6');

  const presetColors = [
    { name: t.red || '红色', value: '#fecaca' },      // 淡红色
    { name: t.orange || '橙色', value: '#fed7aa' },   // 淡橙色
    { name: t.yellow || '黄色', value: '#fef08a' },   // 淡黄色
    { name: t.green || '绿色', value: '#bbf7d0' },    // 淡绿色
    { name: t.blue || '蓝色', value: '#bfdbfe' },     // 淡蓝色
    { name: t.purple || '紫色', value: '#e9d5ff' },   // 淡紫色
    { name: t.pink || '粉色', value: '#fbcfe8' },     // 淡粉色
    { name: t.gray || '灰色', value: '#e5e7eb' },     // 淡灰色
  ];

  const handleColorSelect = (color: string) => {
    onSelectColor(color);
    onClose();
  };

  return (
    <>
      {/* 遮罩层 */}
      <div className="fixed inset-0 z-[200]" onClick={onClose} />
      
      {/* 颜色选择器 */}
      <div
        className="fixed z-[210] bg-white dark:bg-[#21232c] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)] border border-zinc-950/10 dark:border-white/[0.09] p-4 w-72 animate-scale-in"
        style={{
          left: `clamp(9.5rem, ${position.x}px, calc(100vw - 9.5rem))`,
          top: `clamp(1.5rem, ${position.y}px, calc(100dvh - 19rem))`,
          transform: 'translate(-50%, -10px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate pr-2">
            {t.changeNodeColor || '修改节点颜色'}: {nodeId}
          </h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-6 w-6 inline-flex items-center justify-center rounded-md text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#232325] transition-colors duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* 预设颜色 */}
        <div className="mb-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">{t.presetColors || '预设颜色'}</p>
          <div className="grid grid-cols-4 gap-2">
            {presetColors.map((color) => (
              <button
                key={color.value}
                onClick={() => handleColorSelect(color.value)}
                className="group relative w-full aspect-square rounded-lg border border-zinc-950/10 dark:border-white/15 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-transform duration-150 cursor-pointer"
                style={{ backgroundColor: color.value }}
                title={color.name}
                aria-label={color.name}
              >
                <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  <Check className="w-4 h-4 text-zinc-900 drop-shadow-sm" strokeWidth={2} />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 自定义颜色 */}
        <div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">{t.customColor || '自定义颜色'}</p>
          <div className="flex gap-2">
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="w-10 h-9 rounded-lg border border-zinc-950/10 dark:border-white/10 bg-transparent cursor-pointer"
              aria-label={t.customColor || 'Custom color'}
            />
            <input
              type="text"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="flex-1 min-w-0 h-9 px-3 text-sm font-mono bg-white dark:bg-[#141415] text-zinc-900 dark:text-zinc-100 border border-zinc-950/10 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              placeholder="#3b82f6"
            />
            <button
              onClick={() => handleColorSelect(customColor)}
              className="h-9 px-3.5 bg-indigo-600 dark:bg-indigo-500 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
            >
              {t.apply || '应用'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ColorPicker;

