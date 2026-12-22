import React from 'react';
import {
  Download,
  Image,
  FileImage,
  FileCode2,
  FileText,
  Code2,
  MousePointer,
  ArrowRight,
  Type,
  Square,
  Circle,
  Minus,
  Trash2,
  Copy,
  Share2,
  Check,
  Terminal,
} from 'lucide-react';
import { themes } from '../utils/themes';
import type { ThemeConfig, ThemeType } from '../utils/themes';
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
  onDownloadMmd?: () => void;
  exportScale?: number;
  onExportScaleChange?: (scale: number) => void;
  onCopy: (transparent: boolean) => void;
  onCopyCode?: (format: 'raw' | 'markdown') => void;
  onCopyAscii?: () => void;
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
  'absolute right-0 mt-2 bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-[70] p-1 max-h-[min(30rem,70dvh)] overflow-y-auto animate-scale-in';

interface ThemePalette {
  bg: string;
  node: string;
  accent: string;
  isDark: boolean;
}

function parseHexLuminance(color: string | undefined): number | null {
  if (!color) return null;
  const hex = color.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{3,8}$/.test(hex)) return null;
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex.slice(0, 6);
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getThemePalette(config: ThemeConfig): ThemePalette {
  const vars = (config.mermaidConfig.themeVariables ?? {}) as Record<string, string | undefined>;
  const bg = vars.background || (config.mermaidConfig.theme === 'dark' ? '#16171d' : '#ffffff');
  const node = vars.primaryColor || vars.mainBkg || bg;
  const accent = config.annotationColors.primary || vars.lineColor || '#6366f1';
  const lum = parseHexLuminance(bg);
  const darkByClass = /-(900|950)\b|bg-black|#0|#1|#2/.test(config.bgClass);
  const isDark = lum !== null ? lum < 0.35 : darkByClass || config.mermaidConfig.theme === 'dark';
  return { bg, node, accent, isDark };
}

const ThemeSwatches: React.FC<{ palette: ThemePalette }> = ({ palette }) => (
  <span className="inline-flex items-center -space-x-1 flex-shrink-0" aria-hidden="true">
    <span
      className="w-3 h-3 rounded-full border border-zinc-950/15 dark:border-white/20"
      style={{ backgroundColor: palette.bg }}
    />
    <span
      className="w-3 h-3 rounded-full border border-zinc-950/15 dark:border-white/20"
      style={{ backgroundColor: palette.node }}
    />
    <span
      className="w-3 h-3 rounded-full border border-zinc-950/15 dark:border-white/20"
      style={{ backgroundColor: palette.accent }}
    />
  </span>
);

function handleMenuArrowKeys(e: React.KeyboardEvent<HTMLDivElement>) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled])'));
  if (items.length === 0) return;
  e.preventDefault();
  const idx = items.indexOf(document.activeElement as HTMLElement);
  if (e.key === 'Home') {
    items[0]?.focus();
  } else if (e.key === 'End') {
    items[items.length - 1]?.focus();
  } else if (e.key === 'ArrowDown') {
    items[(idx + 1) % items.length]?.focus();
  } else {
    items[(idx - 1 + items.length) % items.length]?.focus();
  }
}

const Toolbar: React.FC<ToolbarProps> = ({
  currentTheme,
  onThemeChange,
  onDownload,
  onDownloadSvg,
  onDownloadMmd,
  exportScale = 3,
  onExportScaleChange,
  onCopy,
  onCopyCode,
  onCopyAscii,
  onShare,
  selectedBackground,
  onBackgroundChange,
  selectedFont,
  onFontChange,
  selectedTool,
  onSelectTool,
  onClearAnnotations,
  annotationCount,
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

  const themeGroups = React.useMemo(() => {
    const light: Array<{ key: ThemeType; name: string; palette: ThemePalette }> = [];
    const dark: Array<{ key: ThemeType; name: string; palette: ThemePalette }> = [];
    for (const key of Object.keys(themes) as ThemeType[]) {
      const palette = getThemePalette(themes[key]);
      const entry = { key, name: themes[key].name, palette };
      if (palette.isDark) {
        dark.push(entry);
      } else {
        light.push(entry);
      }
    }
    return { light, dark };
  }, []);

  const currentPalette = React.useMemo(
    () => getThemePalette(themes[currentTheme]),
    [currentTheme],
  );

  const annotationTools = [
    { id: 'select' as const, icon: MousePointer, label: t.select || 'Select' },
    { id: 'arrow' as const, icon: ArrowRight, label: t.arrow || 'Arrow' },
    { id: 'text' as const, icon: Type, label: t.text || 'Text' },
    { id: 'rect' as const, icon: Square, label: t.rectangle || 'Rectangle' },
    { id: 'circle' as const, icon: Circle, label: t.circle || 'Circle' },
    { id: 'line' as const, icon: Minus, label: t.line || 'Line' },
  ];

  const currentToolConfig =
    annotationTools.find((tool) => tool.id === selectedTool) || annotationTools[0];

  const renderThemeItem = (entry: { key: ThemeType; name: string; palette: ThemePalette }) => {
    const isActive = currentTheme === entry.key;
    return (
      <button
        key={entry.key}
        type="button"
        role="option"
        aria-selected={isActive}
        onClick={() => {
          onThemeChange(entry.key);
          setIsThemeOpen(false);
        }}
        className={`flex items-center justify-between gap-2.5 w-full text-left px-2.5 py-1.5 text-sm rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer ${
          isActive
            ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-medium'
            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
        }`}
      >
        <span className="inline-flex items-center gap-2.5 min-w-0">
          <ThemeSwatches palette={entry.palette} />
          <span className="truncate">{entry.name}</span>
        </span>
        {isActive && <Check className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.75} />}
      </button>
    );
  };

  const scalePicker = onExportScaleChange && (
    <div
      role="group"
      aria-label={t.exportScaleLabel}
      className="px-3 py-1.5 mb-1 flex items-center justify-between gap-2 border-b border-zinc-950/10 dark:border-white/[0.08]"
    >
      <span className="text-xs text-zinc-600 dark:text-zinc-400">{t.exportScaleLabel}</span>
      <div className="inline-flex gap-0.5 p-0.5 rounded-md bg-zinc-100 dark:bg-[#16171d]">
        {[1, 2, 3, 4].map((option) => (
          <button
            key={option}
            type="button"
            role="menuitemradio"
            aria-checked={exportScale === option}
            onClick={() => onExportScaleChange(option)}
            className={`h-6 min-w-7 text-xs tabular-nums rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer ${
              exportScale === option
                ? 'bg-white dark:bg-[#2b2e3b] text-indigo-600 dark:text-indigo-300 font-medium'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {option}x
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
      {/* Theme Selector */}
      <div className="relative">
        <button
          type="button"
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
          <ThemeSwatches palette={currentPalette} />
          <span className="hidden md:inline">{themes[currentTheme].name}</span>
        </button>

        {isThemeOpen && (
          <>
            <div
              className="fixed inset-0 z-[60]"
              onClick={() => setIsThemeOpen(false)}
              aria-hidden="true"
            />
            <div
              role="listbox"
              aria-label={t.theme}
              onKeyDown={handleMenuArrowKeys}
              className={`${MENU_PANEL} w-56`}
            >
              <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                {t.lightThemes}
              </div>
              {themeGroups.light.map(renderThemeItem)}

              <div className="border-t border-zinc-950/10 dark:border-white/[0.08] my-1" />
              <div className="px-2.5 pt-1 pb-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                {t.darkThemes}
              </div>
              {themeGroups.dark.map(renderThemeItem)}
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
      <FontSelector selectedId={selectedFont} onSelectFont={onFontChange} />

      <span
        className="hidden sm:block h-4 w-px bg-zinc-950/10 dark:bg-white/10 mx-0.5"
        aria-hidden="true"
      />

      {/* Annotation Tool Selector */}
      <div className="relative">
        <button
          type="button"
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
          <currentToolConfig.icon
            className="w-4 h-4 text-zinc-500 dark:text-zinc-400"
            strokeWidth={1.5}
          />
          <span className="hidden sm:inline">{currentToolConfig.label}</span>
          {annotationCount > 0 && (
            <span className="font-mono tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
              {annotationCount}
            </span>
          )}
        </button>

        {isAnnotationOpen && (
          <>
            <div
              className="fixed inset-0 z-[60]"
              onClick={() => setIsAnnotationOpen(false)}
              aria-hidden="true"
            />
            <div
              role="menu"
              onKeyDown={handleMenuArrowKeys}
              className={`${MENU_PANEL} w-48`}
            >
              {annotationTools.map((tool) => {
                const Icon = tool.icon;
                const isSelected = selectedTool === tool.id;

                return (
                  <button
                    key={tool.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => {
                      onSelectTool(tool.id);
                      setIsAnnotationOpen(false);
                    }}
                    className={`flex items-center gap-2 w-full text-left px-3 py-2 text-sm rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer ${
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
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onClearAnnotations();
                      setIsAnnotationOpen(false);
                    }}
                    className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 transition-colors duration-150 cursor-pointer"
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
        type="button"
        onClick={onShare}
        className={CONTROL_BTN}
        title={t.share || 'Share'}
        aria-label={t.share || 'Share'}
      >
        <Share2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
        <span className="hidden sm:inline">{t.share || 'Share'}</span>
      </button>

      <span
        className="hidden sm:block h-4 w-px bg-zinc-950/10 dark:bg-white/10 mx-0.5"
        aria-hidden="true"
      />

      {/* Copy Button */}
      <div className="relative">
        <button
          type="button"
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
            <div
              className="fixed inset-0 z-[60]"
              onClick={() => setIsCopyOpen(false)}
              aria-hidden="true"
            />
            <div role="menu" onKeyDown={handleMenuArrowKeys} className={`${MENU_PANEL} w-60`}>
              {scalePicker}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCopy(false);
                  setIsCopyOpen(false);
                }}
                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
              >
                <Image
                  className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                  strokeWidth={1.5}
                />
                <div>
                  <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                    {t.copyWithBackground}
                  </span>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    {t.copyWithBackgroundDesc}
                  </span>
                </div>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCopy(true);
                  setIsCopyOpen(false);
                }}
                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
              >
                <FileImage
                  className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                  strokeWidth={1.5}
                />
                <div>
                  <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                    {t.copyTransparent}
                  </span>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    {t.copyTransparentDesc}
                  </span>
                </div>
              </button>

              {onCopyCode && (
                <>
                  <div className="border-t border-zinc-950/10 dark:border-white/[0.08] my-1" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onCopyCode('raw');
                      setIsCopyOpen(false);
                    }}
                    className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                  >
                    <Code2
                      className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                      strokeWidth={1.5}
                    />
                    <div>
                      <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                        {t.copyCode}
                      </span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                        {t.copyCodeDesc}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onCopyCode('markdown');
                      setIsCopyOpen(false);
                    }}
                    className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                  >
                    <FileText
                      className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                      strokeWidth={1.5}
                    />
                    <div>
                      <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                        {t.copyMarkdown}
                      </span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                        {t.copyMarkdownDesc}
                      </span>
                    </div>
                  </button>
                  {onCopyAscii && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onCopyAscii();
                        setIsCopyOpen(false);
                      }}
                      className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                    >
                      <Terminal
                        className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                        strokeWidth={1.5}
                      />
                      <div>
                        <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                          {t.copyAscii}
                        </span>
                        <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                          {t.copyAsciiDesc}
                        </span>
                      </div>
                    </button>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Primary Action: Export */}
      <div className="relative">
        <button
          type="button"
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
            <div
              className="fixed inset-0 z-[60]"
              onClick={() => setIsDownloadOpen(false)}
              aria-hidden="true"
            />
            <div role="menu" onKeyDown={handleMenuArrowKeys} className={`${MENU_PANEL} w-60`}>
              {scalePicker}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDownload(false);
                  setIsDownloadOpen(false);
                }}
                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
              >
                <Image
                  className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                  strokeWidth={1.5}
                />
                <div>
                  <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                    {t.withBackground}
                  </span>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    {t.withBackgroundDesc}
                  </span>
                </div>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDownload(true);
                  setIsDownloadOpen(false);
                }}
                className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
              >
                <FileImage
                  className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                  strokeWidth={1.5}
                />
                <div>
                  <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                    {t.transparent}
                  </span>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    {t.transparentDesc}
                  </span>
                </div>
              </button>
              {onDownloadSvg && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onDownloadSvg();
                    setIsDownloadOpen(false);
                  }}
                  className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                >
                  <FileCode2
                    className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                    strokeWidth={1.5}
                  />
                  <div>
                    <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                      {t.exportSvg}
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      {t.exportSvgDesc}
                    </span>
                  </div>
                </button>
              )}
              {onDownloadMmd && (
                <>
                  <div className="border-t border-zinc-950/10 dark:border-white/[0.08] my-1" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onDownloadMmd();
                      setIsDownloadOpen(false);
                    }}
                    className="flex items-center gap-3 w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                  >
                    <FileText
                      className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400"
                      strokeWidth={1.5}
                    />
                    <div>
                      <span className="block font-medium text-zinc-900 dark:text-zinc-100">
                        {t.exportMmd}
                      </span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                        {t.exportMmdDesc}
                      </span>
                    </div>
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Toolbar;
