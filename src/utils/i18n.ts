import en from '../locales/en.json';
import zhCN from '../locales/zh-CN.json';
import zhTW from '../locales/zh-TW.json';
import ja from '../locales/ja.json';
import es from '../locales/es.json';
import pt from '../locales/pt.json';

export type Language = 'en' | 'zh-CN' | 'zh-TW' | 'ja' | 'es' | 'pt';

export interface Translation {
  // Header
  appTitle: string;
  share: string;
  shareSuccess: string;
  shareCopied: string;

  // Editor
  editor: string;
  editorSubtitle: string;
  clearEditor: string;
  refreshEditor: string;
  confirmClear: string;

  // Preview
  preview: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  dragToMove: string;
  wheelToZoom: string;
  scrollZoom: string;
  dragMove: string;

  // Toolbar
  theme: string;
  export: string;
  exportDesc: string;
  copy: string;
  copyDesc: string;
  copying: string;
  copyingDesc: string;
  copySuccess: string;
  copySuccessDesc: string;
  copyWithBackground: string;
  copyWithBackgroundDesc: string;
  copyTransparent: string;
  copyTransparentDesc: string;
  withBackground: string;
  withBackgroundDesc: string;
  transparent: string;
  transparentDesc: string;
  exportSvg: string;
  exportSvgDesc: string;

  // Language
  language: string;
  languageName: string;

  // Examples
  examples: string;
  selectExample: string;
  loadExample: string;

  // Background
  background: string;
  selectBackground: string;

  // Font
  font: string;
  selectFont: string;

  // Annotations
  annotations: string;
  select: string;
  arrow: string;
  text: string;
  rectangle: string;
  circle: string;
  line: string;
  clearAll: string;
  clearAnnotations: string;
  confirmClearAnnotations: string;
  doubleClickToEdit: string;
  copyAnnotation: string;
  fontSize: string;
  fontWeight: string;
  fontFamily: string;
  normal: string;
  bold: string;
  strokeWidth: string;

  // Color Picker
  changeNodeColor: string;
  presetColors: string;
  customColor: string;
  apply: string;
  red: string;
  orange: string;
  yellow: string;
  green: string;
  blue: string;
  purple: string;
  pink: string;
  gray: string;

  // Fullscreen
  enterFullscreen: string;
  exitFullscreen: string;

  // Cookie Consent
  cookieTitle: string;
  cookieMessage: string;
  cookieAccept: string;
  cookieDecline: string;

  // Docs & Navigation
  docs: string;
  backToEditor: string;
  poweredBy: string;
  scrollKey: string;
  dragKey: string;
  zoomAction: string;
  moveAction: string;
  copied: string;

  // Docs Page
  docsTitle: string;
  docsSubtitle: string;
  docsToc: string;
  docsNavMermaid: string;
  docsNavIcons: string;
  docsNavCatalog: string;
  docsNavShortcuts: string;
  docsNavLinks: string;
  docsMermaidTitle: string;
  docsMermaidBody: string;
  docsIconsTitle: string;
  docsIconsBody: string;
  docsCatalogTitle: string;
  docsCatalogHint: string;
  docsSearchPlaceholder: string;
  docsNoResults: string;
  docsFilterAll: string;
  docsFilterBuiltin: string;
  docsShortcutsTitle: string;
  docsShortcutZoom: string;
  docsShortcutPan: string;
  docsShortcutEsc: string;
  docsShortcutDelete: string;
  docsShortcutCopy: string;
  docsShortcutDuplicate: string;
  docsShortcutEnter: string;
  docsLinksTitle: string;
  docsLinkIntroTitle: string;
  docsLinkIntroDesc: string;
  docsLinkArchTitle: string;
  docsLinkArchDesc: string;
  docsLinkFlowTitle: string;
  docsLinkFlowDesc: string;
  docsLinkSeqTitle: string;
  docsLinkSeqDesc: string;
  docsLinkClassTitle: string;
  docsLinkClassDesc: string;
  docsLinkGithubDesc: string;
  basedOn: string;
  docsLinkOriginalDesc: string;
  docsOriginalCredit: string;
  noteLabel: string;
  tryInEditor: string;
  wrapLines: string;
  linesCount: string;
  commentAction: string;
  docsPagesLabel: string;
  docsNavDiagramTypes: string;
  docsDiagramTypesTitle: string;
  docsDiagramTypesSubtitle: string;
  docsOfficialRef: string;
  docsTypeFlowchartDesc: string;
  docsTypeSequenceDesc: string;
  docsTypeClassDesc: string;
  docsTypeStateDesc: string;
  docsTypeErDesc: string;
  docsTypeGanttDesc: string;
  docsTypePieDesc: string;
  docsTypeGitDesc: string;
  docsTypeMindmapDesc: string;
  docsTypeTimelineDesc: string;
  docsTypeQuadrantDesc: string;
  docsTypeXyDesc: string;
  docsTypeArchDesc: string;
  docsTypeJourneyDesc: string;
  docsTypeSankeyDesc: string;
  docsTypeKanbanDesc: string;
  docsTypeBlockDesc: string;
  docsTypeC4Desc: string;
  docsTypeRadarDesc: string;
  docsTypeAgentflowDesc: string;
  docsTypeWardleyDesc: string;
  docsTypeIshikawaDesc: string;

  // Extended UX & Accessibility
  searchExamples: string;
  noExamplesFound: string;
  confirmReplaceExampleTitle: string;
  confirmReplaceExampleMessage: string;
  lightThemes: string;
  darkThemes: string;
  copyCode: string;
  copyCodeDesc: string;
  copyMarkdown: string;
  copyMarkdownDesc: string;
  codeCopied: string;
  exportMmd: string;
  exportMmdDesc: string;
  insertIcon: string;
  insertIconTitle: string;
  searchIconsShort: string;
  jumpToLine: string;
  syntaxErrorTitle: string;
  copyFailed: string;
  toggleDarkMode: string;
  githubRepo: string;
  closeDialog: string;
  resizePanels: string;

  // Saved diagrams, ASCII, scale, drag-and-drop & mobile tabs
  savedDiagrams: string;
  saveCurrentDiagram: string;
  diagramNamePlaceholder: string;
  saveAction: string;
  noSavedDiagrams: string;
  diagramSaved: string;
  deleteSavedTitle: string;
  deleteSavedMessage: string;
  copyAscii: string;
  copyAsciiDesc: string;
  asciiCopied: string;
  asciiUnsupported: string;
  exportScaleLabel: string;
  dropFileHint: string;
  fileLoaded: string;
  mobileTabCode: string;
  mobileTabSplit: string;
  mobileTabPreview: string;
  storageFull: string;
  dropNoDiagram: string;
  confirmReplaceSavedMessage: string;
  exportFailed: string;
  asciiFailed: string;

  // Dialog
  confirm: string;
  cancel: string;
}

export const translations: Record<Language, Translation> = {
  'en': en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  'ja': ja,
  'es': es,
  'pt': pt,
};

export function getTranslation(lang: Language): Translation {
  return translations[lang] || translations.en;
}
