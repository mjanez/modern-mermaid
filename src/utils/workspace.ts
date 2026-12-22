import type { Annotation } from '../types/annotation';
import { backgrounds, type BackgroundStyle } from './backgrounds';
import { parseShareURL } from './compression';
import { findExampleById } from './examples';
import { fonts, type FontOption } from './fonts';
import type { Language } from './i18n';
import { loadWorkspacePrefs, type NodeColorMap } from './storage';
import { themes, type ThemeType } from './themes';

export const DRAFT_STORAGE_KEY = 'modern_mermaid_draft';

export interface Workspace {
  code: string;
  theme: ThemeType;
  background: BackgroundStyle;
  font: FontOption;
  annotations: Annotation[];
  nodeColors: NodeColorMap;
  leftPanelWidth: number;
  exportScale: number;
  activeDiagramId: string | null;
  /** The diagram comes from a link, so it must not replace the local draft until edited. */
  fromUrl: boolean;
}

export const findBackground = (id?: string): BackgroundStyle =>
  backgrounds.find((b) => b.id === id) ?? backgrounds[0];

export const findFont = (id?: string): FontOption => fonts.find((f) => f.id === id) ?? fonts[0];

export const asTheme = (value?: string): ThemeType | undefined =>
  Object.keys(themes).find((key): key is ThemeType => key === value);

/** The two default themes follow the UI's light/dark mode; any other choice is left alone. */
export function matchThemeToMode(theme: ThemeType, isDarkMode: boolean): ThemeType {
  if (theme !== 'linearLight' && theme !== 'linearDark') return theme;
  return isDarkMode ? 'linearDark' : 'linearLight';
}

function loadDraft(): string | null {
  try {
    return localStorage.getItem(DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
}

const inRange = (value: unknown, min: number, max: number, fallback: number): number =>
  typeof value === 'number' && value >= min && value <= max ? value : fallback;

/** Precedence: code sent from the docs, then the URL, then what this browser remembers. */
export function loadInitialWorkspace(options: {
  language: Language;
  isDarkMode: boolean;
  defaultCode: string;
  codeOverride?: string | null;
}): Workspace {
  const { language, isDarkMode, defaultCode, codeOverride } = options;
  const shared = parseShareURL() ?? {};
  const prefs = loadWorkspacePrefs();

  const exampleCode = shared.example
    ? findExampleById(shared.example)?.example.code[language]
    : undefined;
  const urlCode = codeOverride ? undefined : (shared.code ?? exampleCode);
  const isReplacedDiagram = Boolean(codeOverride || shared.code);

  return {
    code: codeOverride || urlCode || (loadDraft() ?? defaultCode),
    theme:
      asTheme(shared.theme) ?? matchThemeToMode(asTheme(prefs.theme) ?? 'linearLight', isDarkMode),
    background: findBackground(shared.background ?? prefs.backgroundId),
    font: findFont(shared.font ?? prefs.fontId),
    annotations: isReplacedDiagram ? (shared.annotations ?? []) : (prefs.annotations ?? []),
    nodeColors: isReplacedDiagram ? (shared.nodeColors ?? {}) : (prefs.nodeColors ?? {}),
    leftPanelWidth: inRange(prefs.leftPanelWidth, 20, 80, 30),
    exportScale: inRange(prefs.exportScale, 1, 4, 3),
    activeDiagramId: urlCode || codeOverride ? null : (prefs.activeDiagramId ?? null),
    fromUrl: Boolean(urlCode),
  };
}
