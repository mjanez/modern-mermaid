import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Editor from './Editor';
import type { PreviewHandle } from './Preview';
import Header from './Header';
import Toolbar from './Toolbar';
import ExampleSelector from './ExampleSelector';
import SavedDiagramsMenu from './SavedDiagramsMenu';
import ResizableDivider from './ResizableDivider';
import ConfirmDialog from './ConfirmDialog';
import Toast from './Toast';
import { themes } from '../utils/themes';
import type { ThemeType } from '../utils/themes';
import type { BackgroundStyle } from '../utils/backgrounds';
import type { FontOption } from '../utils/fonts';
import type { Annotation, AnnotationType } from '../types/annotation';
import { useLanguage } from '../contexts/LanguageContext';
import { useDarkMode } from '../contexts/DarkModeContext';
import { X, RefreshCw } from 'lucide-react';
import { trackEvent } from './GoogleAnalytics';
import { AnalyticsEvents } from '../hooks/useAnalytics';
import { generateShareURL } from '../utils/compression';
import { readDiagramFile } from '../utils/diagramFile';
import {
  deleteSavedDiagram,
  loadSavedDiagrams,
  saveSavedDiagrams,
  saveWorkspacePrefs,
  upsertSavedDiagram,
  type NodeColorMap,
  type SavedDiagram,
} from '../utils/storage';
import {
  asTheme,
  DRAFT_STORAGE_KEY,
  findBackground,
  findFont,
  loadInitialWorkspace,
  matchThemeToMode,
} from '../utils/workspace';
import type { AppRoute } from '../App';

const Preview = lazy(() => import('./Preview'));

interface LayoutProps {
  initialCodeOverride?: string | null;
  onConsumeCodeOverride?: () => void;
  onNavigate?: (route: AppRoute) => void;
}

type MobileView = 'code' | 'split' | 'preview';

const DEFAULT_CODE = `graph TD
  A[Start] --> B{Is it working?}
  B -- Yes --> C[Ready]
  B -- No --> D[Debug]`;

const isExtension =
  new URLSearchParams(window.location.search).get('mode') === 'extension' ||
  window.location.protocol === 'chrome-extension:';

const recolorAnnotations = (annotations: Annotation[], theme: ThemeType): Annotation[] => {
  const colors = themes[theme].annotationColors;
  return annotations.map((a) => ({
    ...a,
    color: a.type === 'text' ? colors.text : a.id.endsWith('1') ? colors.secondary : colors.primary,
  }));
};

const Layout: React.FC<LayoutProps> = ({
  initialCodeOverride,
  onConsumeCodeOverride,
  onNavigate,
}) => {
  const { isDarkMode } = useDarkMode();
  const { t, language } = useLanguage();
  const [initial] = useState(() =>
    loadInitialWorkspace({
      language,
      isDarkMode,
      defaultCode: DEFAULT_CODE,
      codeOverride: initialCodeOverride,
    }),
  );
  const [code, setCode] = useState(initial.code);
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(initial.theme);
  const [selectedBackground, setSelectedBackground] = useState<BackgroundStyle>(initial.background);
  const [selectedFont, setSelectedFont] = useState<FontOption>(initial.font);
  const [annotations, setAnnotations] = useState<Annotation[]>(initial.annotations);
  const [nodeColors, setNodeColors] = useState<NodeColorMap>(initial.nodeColors);
  const [leftPanelWidth, setLeftPanelWidth] = useState(initial.leftPanelWidth);
  const [exportScale, setExportScale] = useState(initial.exportScale);
  const [activeDiagramId, setActiveDiagramId] = useState(initial.activeDiagramId);
  const [loadedFromUrl, setLoadedFromUrl] = useState(initial.fromUrl); // 追踪是否从 URL 加载
  const [savedDiagrams, setSavedDiagrams] = useState<SavedDiagram[]>(loadSavedDiagrams);
  const [pendingDiagram, setPendingDiagram] = useState<SavedDiagram | null>(null);
  const [selectedTool, setSelectedTool] = useState<AnnotationType | 'select' | null>('select');
  const [mobileView, setMobileView] = useState<MobileView>('split');
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [showClearAnnotationsDialog, setShowClearAnnotationsDialog] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [syntaxErrorLine, setSyntaxErrorLine] = useState<number | null>(null);
  const [jumpRequest, setJumpRequest] = useState<{ line: number; nonce: number } | null>(null);
  const previewRef = useRef<PreviewHandle>(null);
  const annotationCount = annotations.length;

  // The default diagram theme follows the UI mode when it is toggled
  const [prevDarkMode, setPrevDarkMode] = useState(isDarkMode);
  if (prevDarkMode !== isDarkMode) {
    setPrevDarkMode(isDarkMode);
    const nextTheme = matchThemeToMode(currentTheme, isDarkMode);
    if (nextTheme !== currentTheme) {
      setCurrentTheme(nextTheme);
      setAnnotations(recolorAnnotations(annotations, nextTheme));
    }
  }

  const closeToast = useCallback(() => setToast(null), []);
  const showSuccess = (message: string) => setToast({ message, type: 'success' });
  const showError = (message: string) => setToast({ message, type: 'error' });

  // Once a linked diagram is edited it becomes the local draft, so the link must stop
  // overriding it on reload.
  const detachFromUrl = (extraParams: string[] = []) => {
    const url = new URL(window.location.href);
    for (const key of ['c', 'a', 'nc', 'example', 'bg', 'font', ...extraParams]) {
      url.searchParams.delete(key);
    }
    window.history.replaceState({}, '', url.toString());
    setLoadedFromUrl(false);
  };

  const updateAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>> = (action) => {
    if (loadedFromUrl) detachFromUrl();
    setAnnotations(action);
  };

  const updateNodeColors: React.Dispatch<React.SetStateAction<NodeColorMap>> = (action) => {
    if (loadedFromUrl) detachFromUrl();
    setNodeColors(action);
  };

  const handleDownload = (transparent: boolean) => {
    // 追踪导出操作
    trackEvent(AnalyticsEvents.EXPORT_IMAGE, {
      format: transparent ? 'png' : 'jpg',
      transparent: transparent,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount
    });
    
    if (previewRef.current) {
      previewRef.current.exportImage(transparent);
    }
  };

  const handleDownloadSvg = () => {
    trackEvent(AnalyticsEvents.EXPORT_IMAGE, {
      format: 'svg',
      transparent: true,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount,
    });
    if (previewRef.current) {
      previewRef.current.exportSvg();
    }
  };

  const handleCopy = (transparent: boolean) => {
    // 追踪复制操作
    trackEvent('copy_image', {
      transparent: transparent,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount
    });
    
    if (previewRef.current) {
      previewRef.current.copyImage(transparent);
    }
  };

  const copyTextWithToast = (text: string, successMsg: string) => {
    const legacyCopy = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      if (copied) showSuccess(successMsg);
      else showError(t.copyFailed);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => showSuccess(successMsg), legacyCopy);
    } else {
      legacyCopy();
    }
  };

  const handleCopyAscii = async () => {
    if (!previewRef.current) return;
    try {
      const text = await previewRef.current.renderAscii();
      trackEvent('copy_ascii', { code_length: code.length });
      copyTextWithToast(text, t.asciiCopied);
    } catch (err) {
      const unsupported = err instanceof Error && err.name === 'UnsupportedFormatError';
      showError(unsupported ? t.asciiUnsupported : t.asciiFailed);
    }
  };

  const handleSaveDiagram = (name: string) => {
    // Read again: another tab may have saved since this one loaded
    const { items, id } = upsertSavedDiagram(
      loadSavedDiagrams(),
      {
        name,
        code,
        theme: currentTheme,
        backgroundId: selectedBackground.id,
        fontId: selectedFont.id,
        annotations,
        nodeColors,
      },
      activeDiagramId,
    );
    if (!saveSavedDiagrams(items)) {
      showError(t.storageFull);
      return;
    }
    setSavedDiagrams(items);
    setActiveDiagramId(id);
    showSuccess(t.diagramSaved);
  };

  const openSavedDiagram = (diagram: SavedDiagram) => {
    detachFromUrl(['theme']);
    setCode(diagram.code);
    setCurrentTheme(asTheme(diagram.theme) ?? currentTheme);
    setSelectedBackground(findBackground(diagram.backgroundId));
    setSelectedFont(findFont(diagram.fontId));
    setAnnotations(diagram.annotations);
    setNodeColors(diagram.nodeColors);
    setActiveDiagramId(diagram.id);
  };

  const handleLoadDiagram = (diagram: SavedDiagram) => {
    const isSaved = savedDiagrams.some(
      (item) =>
        item.code === code && JSON.stringify(item.annotations) === JSON.stringify(annotations),
    );
    const isPristine = (code === DEFAULT_CODE || !code.trim()) && annotations.length === 0;
    if (loadedFromUrl || isSaved || isPristine) openSavedDiagram(diagram);
    else setPendingDiagram(diagram);
  };

  const handleDeleteDiagram = (id: string) => {
    setSavedDiagrams(deleteSavedDiagram(loadSavedDiagrams(), id));
    if (id === activeDiagramId) setActiveDiagramId(null);
  };

  const handleDrop = async (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    setIsDropTarget(false);
    const dropped = e.dataTransfer.files[0];
    const diagram = dropped ? await readDiagramFile(dropped).catch(() => null) : null;
    if (!diagram) {
      showError(t.dropNoDiagram);
      return;
    }
    detachFromUrl();
    setCode(diagram);
    setAnnotations([]);
    setNodeColors({});
    setActiveDiagramId(null);
    showSuccess(t.fileLoaded);
  };

  const handleCopyCode = (format: 'raw' | 'markdown') => {
    const payload =
      format === 'markdown' ? `\`\`\`mermaid\n${code.trimEnd()}\n\`\`\`` : code;
    trackEvent('copy_code', {
      format,
      theme: currentTheme,
      code_length: code.length,
    });
    copyTextWithToast(payload, t.codeCopied);
  };

  const handleDownloadMmd = () => {
    trackEvent(AnalyticsEvents.EXPORT_IMAGE, {
      format: 'mmd',
      transparent: false,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount,
    });
    const content = code.endsWith('\n') ? code : `${code}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `mermaid-diagram-${Date.now()}.mmd`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleJumpToLine = (line: number) => {
    if (isFullscreen) {
      setIsFullscreen(false);
    }
    if (mobileView === 'preview') setMobileView('code');
    setJumpRequest({ line, nonce: Date.now() });
  };

  const handleShare = () => {
    // 生成分享链接
    const shareURL = generateShareURL({
      code: code,
      theme: currentTheme,
      background: selectedBackground.id,
      font: selectedFont.id,
      annotations,
      nodeColors,
    });
    
    // 追踪分享操作
    trackEvent('share_link', {
      theme: currentTheme,
      background: selectedBackground.id,
      font: selectedFont.id,
      code_length: code.length,
      compressed_url_length: shareURL.length
    });
    
    copyTextWithToast(shareURL, t.shareCopied);
  };

  const handleBackgroundChange = (bg: BackgroundStyle) => {
    // 追踪背景更改
    trackEvent(AnalyticsEvents.BACKGROUND_CHANGE, {
      background_id: bg.id,
      background_name: bg.name,
      theme: currentTheme
    });
    
    setSelectedBackground(bg);
  };

  const handleFontChange = (font: FontOption) => {
    // 追踪字体更改
    trackEvent(AnalyticsEvents.FONT_CHANGE, {
      font_id: font.id,
      font_name: font.name,
      theme: currentTheme
    });
    
    setSelectedFont(font);
  };

  // 清空编辑器
  const handleClearEditor = () => {
    setShowClearDialog(true);
  };

  const confirmClearEditor = () => {
    // 追踪清空编辑器操作
    trackEvent(AnalyticsEvents.EDITOR_CLEAR, {
      theme: currentTheme,
      code_length: code.length
    });
    
    setCode('');
    setActiveDiagramId(null);
    detachFromUrl();
  };

  // 刷新预览（重新触发预览生成）
  const handleRefreshEditor = () => {
    // 追踪刷新操作
    trackEvent(AnalyticsEvents.EDITOR_REFRESH, {
      theme: currentTheme
    });
    
    if (previewRef.current) {
      previewRef.current.refresh();
    }
  };

  // 标注工具处理
  const handleSelectTool = (tool: AnnotationType | 'select') => {
    // 追踪标注工具选择
    trackEvent('annotation_tool_select', {
      tool: tool,
      previous_tool: selectedTool,
      theme: currentTheme
    });
    
    setSelectedTool(tool);
  };

  const handleClearAnnotations = () => {
    if (annotationCount > 0) {
      setShowClearAnnotationsDialog(true);
    }
  };

  const confirmClearAnnotations = () => {
    // 追踪清空标注操作
    trackEvent(AnalyticsEvents.ANNOTATION_CLEAR_ALL, {
      annotation_count: annotationCount,
      theme: currentTheme
    });
    
    updateAnnotations([]);
    setShowClearAnnotationsDialog(false);
  };

  const handleResize = (width: number) => {
    setLeftPanelWidth(width);
  };

  const handleToggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
    
    // 追踪全屏切换
    trackEvent(AnalyticsEvents.FULLSCREEN_TOGGLE, {
      fullscreen: newFullscreenState,
      theme: currentTheme
    });
    
    setIsFullscreen(newFullscreenState);
  };

  // 主题更改处理
  const handleThemeChange = (theme: ThemeType) => {
    // 追踪主题更改
    trackEvent(AnalyticsEvents.THEME_CHANGE, {
      theme: theme,
      previous_theme: currentTheme
    });
    
    setCurrentTheme(theme);
    setAnnotations((prev) => recolorAnnotations(prev, theme));
    
    // 更新 URL 参数
    const url = new URL(window.location.href);
    url.searchParams.set('theme', theme);
    window.history.pushState({}, '', url.toString());
  };

  // 示例选择处理
  const handleExampleSelect = (exampleCode: string, exampleId?: string) => {
    // 追踪示例选择
    trackEvent(AnalyticsEvents.EXAMPLE_SELECT, {
      code_length: exampleCode.length,
      theme: currentTheme,
      example_id: exampleId
    });
    
    detachFromUrl();
    setCode(exampleCode);
    setNodeColors({});
    setActiveDiagramId(null);
    setLoadedFromUrl(true);
    
    // 更新 URL 参数（保留主题参数）
    if (exampleId) {
      const url = new URL(window.location.href);
      url.searchParams.set('example', exampleId);
      // 确保主题参数也存在
      url.searchParams.set('theme', currentTheme);
      window.history.pushState({}, '', url.toString());
    }
  };

  const handleCodeChange = (newCode: string) => {
    if (loadedFromUrl) detachFromUrl();
    setCode(newCode);
  };

  useEffect(() => {
    if (isExtension) document.body.classList.add('extension-popup');
    if (initial.fromUrl) {
      const isExample = new URLSearchParams(window.location.search).has('example');
      trackEvent(isExample ? 'example_loaded_from_url' : 'shared_link_opened', {
        theme: initial.theme,
        code_length: initial.code.length,
      });
    }
  }, [initial]);

  useEffect(() => {
    if (initialCodeOverride) onConsumeCodeOverride?.();
  }, [initialCodeOverride, onConsumeCodeOverride]);

  // ESC 键退出全屏
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  // Remember the workspace, unless it is an unedited diagram opened from a link
  useEffect(() => {
    if (loadedFromUrl) return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, code);
    } catch {
      // Ignore storage quota errors
    }
    saveWorkspacePrefs({
      theme: currentTheme,
      backgroundId: selectedBackground.id,
      fontId: selectedFont.id,
      leftPanelWidth,
      exportScale,
      annotations,
      nodeColors,
      activeDiagramId,
    });
  }, [
    loadedFromUrl,
    code,
    currentTheme,
    selectedBackground,
    selectedFont,
    leftPanelWidth,
    exportScale,
    annotations,
    nodeColors,
    activeDiagramId,
  ]);

  const mobileTabs: Array<{ id: MobileView; label: string }> = [
    { id: 'code', label: t.mobileTabCode },
    { id: 'split', label: t.mobileTabSplit },
    { id: 'preview', label: t.mobileTabPreview },
  ];
  const editorPaneClass = {
    code: 'flex flex-1',
    split: 'flex h-[38dvh] min-h-[200px]',
    preview: 'hidden md:flex',
  }[mobileView];

  return (
    <div className={`h-dvh overflow-hidden bg-zinc-50 dark:bg-[#111216] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-150 ${isExtension ? 'extension-popup' : ''}`}>
      {!isFullscreen && !isExtension && <Header currentRoute="editor" onNavigate={onNavigate} />}
      {!isFullscreen && (
        <div className="md:hidden flex-shrink-0 p-1.5 bg-white dark:bg-[#16171d] border-b border-zinc-950/10 dark:border-white/[0.08]">
          <div
            role="group"
            aria-label={`${t.editor} / ${t.preview}`}
            className="flex gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-[#111216]"
          >
            {mobileTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={mobileView === tab.id}
                onClick={() => setMobileView(tab.id)}
                className={`flex-1 h-10 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer ${
                  mobileView === tab.id
                    ? 'bg-white dark:bg-[#2b2e3b] text-zinc-900 dark:text-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <main 
        className="relative flex-1 flex flex-col md:flex-row overflow-hidden min-h-0"
        style={{ '--left-panel-width': `${leftPanelWidth}%` } as React.CSSProperties}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          setIsDropTarget(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDropTarget(false);
        }}
        onDrop={handleDrop}
      >
        {isDropTarget && (
          <div className="absolute inset-2 z-50 pointer-events-none flex items-center justify-center rounded-xl border-2 border-dashed border-indigo-500 bg-indigo-50/90 dark:bg-[#1b1d2e]/90">
            <p className="text-sm font-medium text-indigo-700 dark:text-indigo-200">{t.dropFileHint}</p>
          </div>
        )}
        {/* Left Pane: Editor */}
        {!isFullscreen && (
          <div 
            className={`${editorPaneClass} w-full md:h-auto md:min-h-0 md:w-[var(--left-panel-width)] md:flex-none border-b md:border-b-0 md:border-r border-zinc-950/10 dark:border-white/[0.08] flex-col bg-white dark:bg-[#1b1d24] z-30 min-w-0`}
          >
           <div className="flex-shrink-0 h-12 px-3 sm:px-4 border-b border-zinc-950/10 dark:border-white/[0.08] bg-white dark:bg-[#16171d] flex items-center justify-between gap-2">
             <div className="flex items-center gap-2 min-w-0">
               <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.editor}</span>
               <ExampleSelector
                 onSelectExample={handleExampleSelect}
                 currentCode={code}
                 defaultCode={DEFAULT_CODE}
               />
               <SavedDiagramsMenu
                 diagrams={savedDiagrams}
                 activeId={activeDiagramId}
                 onSave={handleSaveDiagram}
                 onLoad={handleLoadDiagram}
                 onDelete={handleDeleteDiagram}
               />
               
               {/* Refresh & clear buttons */}
               <div className="flex items-center gap-1">
                 <button
                   onClick={handleRefreshEditor}
                   className="h-8 w-8 inline-flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                   title={t.refreshEditor}
                   aria-label={t.refreshEditor}
                 >
                   <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
                 </button>
                 <button
                   onClick={handleClearEditor}
                   className="h-8 w-8 inline-flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                   title={t.clearEditor}
                   aria-label={t.clearEditor}
                 >
                   <X className="w-4 h-4" strokeWidth={1.5} />
                 </button>
               </div>
             </div>
           </div>
           <div className="flex-1 overflow-hidden min-h-0">
             <Editor
               code={code}
               onChange={handleCodeChange}
               errorLine={syntaxErrorLine}
               jumpRequest={jumpRequest}
             />
           </div>
        </div>
        )}
        
        {/* Resizable divider */}
        {!isFullscreen && (
          <ResizableDivider onResize={handleResize} currentWidth={leftPanelWidth} />
        )}
        
        {/* Right Pane: Preview */}
        <div 
          className={`${mobileView === 'code' && !isFullscreen ? 'hidden md:flex' : 'flex'} bg-zinc-50 dark:bg-[#111216] flex-col relative flex-1 min-h-0 min-w-0`}
        >
           <div className="absolute top-3 right-3 left-14 md:left-auto md:top-4 md:right-4 z-10 flex items-start justify-end gap-2 pointer-events-none">
              <Toolbar 
                currentTheme={currentTheme} 
                onThemeChange={handleThemeChange}
                onDownload={handleDownload}
                onDownloadSvg={handleDownloadSvg}
                onDownloadMmd={handleDownloadMmd}
                onCopy={handleCopy}
                onCopyCode={handleCopyCode}
                onCopyAscii={handleCopyAscii}
                exportScale={exportScale}
                onExportScaleChange={setExportScale}
                onShare={handleShare}
                selectedBackground={selectedBackground.id}
                onBackgroundChange={handleBackgroundChange}
                selectedFont={selectedFont.id}
                onFontChange={handleFontChange}
                selectedTool={selectedTool}
                onSelectTool={handleSelectTool}
                onClearAnnotations={handleClearAnnotations}
                annotationCount={annotationCount}
              />
           </div>
           <Suspense
             fallback={
               <div className="flex-1 flex items-center justify-center">
                 <div className="animate-spin rounded-full h-8 w-8 border-2 border-zinc-200 dark:border-zinc-800 border-t-indigo-600 dark:border-t-indigo-400" />
               </div>
             }
           >
             <Preview
               ref={previewRef}
               code={code}
               themeConfig={themes[currentTheme]}
               customBackground={selectedBackground}
               customFont={selectedFont}
               exportScale={exportScale}
               onCodeChange={handleCodeChange}
               selectedTool={selectedTool}
               onSelectTool={handleSelectTool}
               annotations={annotations}
               onAnnotationsChange={updateAnnotations}
               nodeColors={nodeColors}
               onNodeColorsChange={updateNodeColors}
               isFullscreen={isFullscreen}
               onToggleFullscreen={handleToggleFullscreen}
               onSyntaxErrorChange={(err) => setSyntaxErrorLine(err?.line ?? null)}
               onJumpToLine={handleJumpToLine}
             />
           </Suspense>
        </div>
      </main>

      {/* 清空编辑器确认对话框 */}
      <ConfirmDialog
        isOpen={showClearDialog}
        title={t.clearEditor}
        message={t.confirmClear}
        onConfirm={confirmClearEditor}
        onCancel={() => setShowClearDialog(false)}
        variant="danger"
      />

      <ConfirmDialog
        isOpen={pendingDiagram !== null}
        title={t.confirmReplaceExampleTitle}
        message={t.confirmReplaceSavedMessage}
        onConfirm={() => {
          if (pendingDiagram) openSavedDiagram(pendingDiagram);
        }}
        onCancel={() => setPendingDiagram(null)}
      />

      {/* 清空标注确认对话框 */}
      <ConfirmDialog
        isOpen={showClearAnnotationsDialog}
        title={t.clearAnnotations}
        message={t.confirmClearAnnotations}
        onConfirm={confirmClearAnnotations}
        onCancel={() => setShowClearAnnotationsDialog(false)}
        variant="danger"
      />

      {/* Toast 通知 */}
      {toast && (
        <Toast
          key={toast.message}
          message={toast.message}
          onClose={closeToast}
          duration={toast.type === 'error' ? 5000 : 3000}
          type={toast.type}
        />
      )}
    </div>
  );
};

export default Layout;
