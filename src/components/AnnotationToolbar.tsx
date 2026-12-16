import React from 'react';
import { MousePointer, ArrowRight, Type, Square, Circle, Minus, Trash2 } from 'lucide-react';
import type { AnnotationType } from '../types/annotation';
import { useLanguage } from '../contexts/LanguageContext';

interface AnnotationToolbarProps {
  selectedTool: AnnotationType | 'select' | null;
  onSelectTool: (tool: AnnotationType | 'select') => void;
  onClearAll: () => void;
  annotationCount: number;
}

const AnnotationToolbar: React.FC<AnnotationToolbarProps> = ({
  selectedTool,
  onSelectTool,
  onClearAll,
  annotationCount
}) => {
  const { t } = useLanguage();

  const tools = [
    { id: 'select' as const, icon: MousePointer, label: t.select || '选择' },
    { id: 'arrow' as const, icon: ArrowRight, label: t.arrow || '箭头' },
    { id: 'text' as const, icon: Type, label: t.text || '文字' },
    { id: 'rect' as const, icon: Square, label: t.rectangle || '矩形' },
    { id: 'circle' as const, icon: Circle, label: t.circle || '圆形' },
    { id: 'line' as const, icon: Minus, label: t.line || '直线' },
  ];

  return (
    <div className="absolute top-20 right-4 bg-white dark:bg-[#21232c] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] border border-zinc-950/10 dark:border-white/[0.09] p-1.5 z-40 flex flex-col gap-1">
      {/* 工具标题 */}
      <div className="px-2.5 py-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 border-b border-zinc-950/10 dark:border-white/10 mb-0.5">
        {t.annotations || '标注工具'} {annotationCount > 0 && `(${annotationCount})`}
      </div>
      
      {/* 工具按钮 */}
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isSelected = selectedTool === tool.id;
        
        return (
          <button
            key={tool.id}
            onClick={() => onSelectTool(tool.id)}
            className={`
              flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40
              ${isSelected 
                ? 'bg-indigo-600 dark:bg-indigo-500 text-white' 
                : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#232325]'
              }
            `}
            title={tool.label}
          >
            <Icon className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">{tool.label}</span>
          </button>
        );
      })}
      
      {/* 清空按钮 */}
      {annotationCount > 0 && (
        <>
          <div className="border-t border-zinc-950/10 dark:border-white/10 my-0.5" />
          <button
            onClick={onClearAll}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
            title={t.clearAnnotations || '清空标注'}
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">{t.clearAll || '清空'}</span>
          </button>
        </>
      )}
    </div>
  );
};

export default AnnotationToolbar;

