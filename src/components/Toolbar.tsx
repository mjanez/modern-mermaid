import React from 'react';
import { Download, Palette, Image, FileImage, FileCode2, MousePointer, ArrowRight, Type, Square, Circle, Minus, Trash2, Copy, Share2 } from 'lucide-react';
import { themes } from '../utils/themes';
import type { ThemeType } from '../utils/themes';
import { useLanguage } from '../contexts/LanguageContext';
import BackgroundSelector from './BackgroundSelector';
import FontSelector from './FontSelector';
import type { BackgroundStyle } from '../utils/backgrounds';
import type { FontOption } from '../utils/fonts';
import type { AnnotationType } from '../types/annotation';

interface ToolbarProps {
  currentTheme: ThemeType;
  onThemeChange: (theme: ThemeType) => void;
  onDownload: (transparent: boolean) => void;
  onDownloadSvg?: () => void;
  onCopy: (transparent: boolean) => void;
  onShare: () => void;
  selectedBackground: string;
  onBackgroundChange: (bg: BackgroundStyle) => void;
  selectedFont: string;
  onFontChange: (font: FontOption) => void;
  selectedTool: AnnotationType | 'select' | null;
  onSelectTool: (tool: AnnotationType | 'select') => void;
  onClearAnnotations: () => void;
  annotationCount: number;
}

const CONTROL_BTN =
  'h-8 inline-flex items-center gap-2 px-3 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer';

const MENU_PANEL =
  'absolute right-0 mt-2 bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-[70] p-1 max-h-80 overflow-y-auto animate-scale-in';

const Toolbar: React.FC<ToolbarProps> = ({ 
  currentTheme, 
  onThemeChange, 
  onDownload,
  onDownloadSvg,
  onCopy,
  onShare,
  selectedBackground,
  onBackgroundChange,
  selectedFont,
  onFontChange,
  selectedTool,
  onSelectTool,
  onClearAnnotations,
  annotationCount
}) => {
  const [isThemeOpen, setIsThemeOpen] = React.useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = React.useState(false);
  const [isCopyOpen, setIsCopyOpen] = React.useState(false);
  const [isAnnotationOpen, setIsAnnotationOpen] = React.useState(false);
  const { t } = useLanguage();

  const closeAllMenus = () => {
    setIsThemeOpen(false);
    setIsDownloadOpen(false);
    setIsCopyOpen(false);
    setIsAnnotationOpen(false);
  };

  React.useEffect(() => {
    if (!isThemeOpen && !isDownloadOpen && !isCopyOpen && !isAnnotationOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAllMenus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isThemeOpen, isDownloadOpen, isCopyOpen, isAnnotationOpen]);

  const annotationTools = [
    { id: 'select' as const, icon: MousePointer, label: t.select || 'Select' },
    { id: 'arrow' as const, icon: ArrowRight, label: t.arrow || 'Arrow' },
    { id: 'text' as const, icon: Type, label: t.text || 'Text' },
    { id: 'rect' as const, icon: Square, label: t.rectangle || 'Rectangle' },
    { id: 'circle' as const, icon: Circle, label: t.circle || 'Circle' },
    { id: 'line' as const, icon: Minus, label: t.line || 'Line' },
  ];

  const currentToolConfig = annotationTools.find(tool => tool.id === selectedTool) || annotationTools[0];

  return (
    <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
      {/* Theme Selector */}
      <div className="relative">
        <button
          onClick={() => {
            const next = !isThemeOpen;
            closeAllMenus();
            setIsThemeOpen(next);
          }}
          aria-expanded={isThemeOpen}
          aria-haspopup="listbox"
          className={CONTROL_BTN}
          title={themes[currentTheme].name}
        >
          <Palette className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          <span className="hidden md:inline">{themes[currentTheme].name}</span>
        </button>
        
        {isThemeOpen && (
          <>
            <div className="fixed inset-0 z-[60]" onClick={() => setIsThemeOpen(false)} />
            <div className={`${MENU_PANEL} w-48`}>
              {(Object.keys(themes) as ThemeType[]).map((themeKey) => (
                <button
                  key={themeKey}
                  onClick={() => {
                    onThemeChange(themeKey);
                    setIsThemeOpen(false);
                  }}
                  className={`block w-full text-left px-3 py-2 text-sm rounded-lg transition-colors duration-150 cursor-pointer ${
                    currentTheme === themeKey 
                      ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-medium' 
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
                  }`}
                >
                  {themes[themeKey].name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Background Selector */}
      <BackgroundSelector
        selectedId={selectedBackground}
        onSelectBackground={onBackgroundChange}
      />

      {/* Font Selector */}
      <FontSelector
        selectedId={selectedFont}
        onSelectFont={onFontChange}
      />

      <span className="hidden sm:block h-4 w-px bg-zinc-950/10 dark:bg-white/10 mx-0.5" aria-hidden="true" />

      {/* Annotation Tool Selector */}
      <div className="relative">
        <button
          onClick={() => {
            const next = !isAnnotationOpen;
            closeAllMenus();
            setIsAnnotationOpen(next);
          }}
          aria-expanded={isAnnotationOpen}
          aria-haspopup="menu"
          className={CONTROL_BTN}
          title={t.annotations || 'Annotations'}
        >
          <currentToolConfig.icon className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          <span className="hidden sm:inline">{currentToolConfig.label}</span>
          {annotationCount > 0 && (
            <span className="font-mono tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
              {annotationCount}
            </span>
          )}
        </button>
        
        {isAnnotationOpen && (
          <>
            <div className="fixed inset-0 z-[60]" onClick={() => setIsAnnotationOpen(false)} />
            <div className={`${MENU_PANEL} w-48`}>
              {annotationTools.map((tool) => {
                const Icon = tool.icon;
                const isSelected = selectedTool === tool.id;
                
                return (
                  <button
                    key={tool.id}
                    onClick={() => {
                      onSelectTool(tool.id);
                      setIsAnnotationOpen(false);
                    }}
                    className={`flex items-center gap-2 w-full text-left px-3 py-2 text-sm rounded-lg transition-colors duration-150 cursor-pointer ${
                      isSelected 
                        ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-medium' 
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
              
              {annotationCount > 0 && (
                <>
                  <div className="border-t border-zinc-950/10 dark:border-white/10 my-1" />
                  <button
                    onClick={() => {
                      onClearAnnotations();
                      setIsAnnotationOpen(false);
                    }}
                    className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors duration-150 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    <span>{t.clearAll || 'Clear'}</span>
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Share Button */}
      <button
        onClick={onShare}
        className={CONTROL_BTN}
        title={t.share || 'Share'}
        aria-label={t.share || 'Share'}
      >
        <Share2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
        <span className="hidden sm:inline">{t.share || 'Share'}</span>
      </button>

      <span className="hidden sm:block h-4 w-px bg-zinc-950/10 dark:bg-white/10 mx-0.5" aria-hidden="true" />

      {/* Copy Button */}
      <div className="relative">
        <button
          onClick={() => {
            const next = !isCopyOpen;
            closeAllMenus();
            setIsCopyOpen(next);
          }}
          aria-expanded={isCopyOpen}
          aria-haspopup="menu"
          className={CONTROL_BTN}
        >
          <Copy className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          <span>{t.copy}</span>
        </button>
        
        {isCopyOpen && (
           <>
           <div className="fixed inset-0 z-[60]" onClick={() => setIsCopyOpen(false)} />
           <div className={`${MENU_PANEL} w-56`}>
             <button
               onClick={() => { onCopy(false); setIsCopyOpen(false); }}
               className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] transition-colors duration-150 cursor-pointer"
             >
               <Image className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
               <div>
                 <span className="block font-medium text-zinc-900 dark:text-zinc-100">{t.copyWithBackground}</span>
                 <span className="block text-xs text-zinc-500 dark:text-zinc-400">{t.copyWithBackgroundDesc}</span>
               </div>
             </button>
             <button
               onClick={() => { onCopy(true); setIsCopyOpen(false); }}
               className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] transition-colors duration-150 cursor-pointer"
             >
               <FileImage className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
               <div>
                 <span className="block font-medium text-zinc-900 dark:text-zinc-100">{t.copyTransparent}</span>
                 <span className="block text-xs text-zinc-500 dark:text-zinc-400">{t.copyTransparentDesc}</span>
               </div>
             </button>
           </div>
         </>
        )}
      </div>

      {/* Primary Action: Export */}
      <div className="relative">
        <button
          onClick={() => {
            const next = !isDownloadOpen;
            closeAllMenus();
            setIsDownloadOpen(next);
          }}
          aria-expanded={isDownloadOpen}
          aria-haspopup="menu"
          className="h-8 inline-flex items-center gap-2 px-3 text-sm font-medium text-white bg-indigo-600 dark:bg-indigo-500 hover:bg-indigo-700 dark:hover:bg-indigo-600 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
        >
          <Download className="w-4 h-4" strokeWidth={1.5} />
          <span>{t.export}</span>
        </button>
        
        {isDownloadOpen && (
           <>
           <div className="fixed inset-0 z-[60]" onClick={() => setIsDownloadOpen(false)} />
           <div className={`${MENU_PANEL} w-56`}>
             <button
               onClick={() => { onDownload(false); setIsDownloadOpen(false); }}
               className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] transition-colors duration-150 cursor-pointer"
             >
               <Image className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
               <div>
                 <span className="block font-medium text-zinc-900 dark:text-zinc-100">{t.withBackground}</span>
                 <span className="block text-xs text-zinc-500 dark:text-zinc-400">{t.withBackgroundDesc}</span>
               </div>
             </button>
             <button
               onClick={() => { onDownload(true); setIsDownloadOpen(false); }}
               className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] transition-colors duration-150 cursor-pointer"
             >
               <FileImage className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
               <div>
                 <span className="block font-medium text-zinc-900 dark:text-zinc-100">{t.transparent}</span>
                 <span className="block text-xs text-zinc-500 dark:text-zinc-400">{t.transparentDesc}</span>
               </div>
             </button>
             {onDownloadSvg && (
               <button
                 onClick={() => { onDownloadSvg(); setIsDownloadOpen(false); }}
                 className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] transition-colors duration-150 cursor-pointer"
               >
                 <FileCode2 className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
                 <div>
                   <span className="block font-medium text-zinc-900 dark:text-zinc-100">{t.exportSvg}</span>
                   <span className="block text-xs text-zinc-500 dark:text-zinc-400">{t.exportSvgDesc}</span>
                 </div>
               </button>
             )}
           </div>
         </>
        )}
      </div>      
    </div>
  );
};

export default Toolbar;
