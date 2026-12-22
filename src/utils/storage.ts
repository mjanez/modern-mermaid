import type { Annotation } from '../types/annotation';
import type { ThemeType } from './themes';

export type NodeColorMap = Record<string, { fill: string; stroke: string }>;

export interface WorkspacePrefs {
  theme?: ThemeType;
  backgroundId?: string;
  fontId?: string;
  leftPanelWidth?: number;
  exportScale?: number;
  annotations?: Annotation[];
  nodeColors?: NodeColorMap;
  activeDiagramId?: string | null;
}

export interface SavedDiagram {
  id: string;
  name: string;
  code: string;
  theme: ThemeType;
  backgroundId: string;
  fontId: string;
  annotations: Annotation[];
  nodeColors: NodeColorMap;
  updatedAt: number;
}

const SAFE_COLOR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i;
const SAFE_NODE_ID = /^[^"\\<>{}\n\r]{1,200}$/;

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isPoint = (v: unknown): boolean =>
  isObject(v) && Number.isFinite(v.x) && Number.isFinite(v.y);

// Node colors end up inside a <style> tag and can arrive from a shared URL, so anything
// that could break out of the declaration is dropped here.
export function sanitizeNodeColors(value: unknown): NodeColorMap {
  if (!isObject(value)) return {};
  const safe: NodeColorMap = {};
  for (const [id, colors] of Object.entries(value)) {
    if (!SAFE_NODE_ID.test(id) || !isObject(colors)) continue;
    const { fill, stroke } = colors;
    if (typeof fill !== 'string' || typeof stroke !== 'string') continue;
    if (SAFE_COLOR.test(fill) && SAFE_COLOR.test(stroke)) safe[id] = { fill, stroke };
  }
  return safe;
}

function isAnnotation(value: unknown): value is Annotation {
  if (!isObject(value)) return false;
  if (typeof value.id !== 'string' || typeof value.color !== 'string') return false;
  if (!SAFE_COLOR.test(value.color) || !Number.isFinite(value.strokeWidth)) return false;
  switch (value.type) {
    case 'arrow':
    case 'line':
      return isPoint(value.start) && isPoint(value.end);
    case 'text':
      return (
        isPoint(value.position) &&
        typeof value.text === 'string' &&
        Number.isFinite(value.fontSize) &&
        (value.fontFamily === undefined || typeof value.fontFamily === 'string')
      );
    case 'rect':
      return (
        isPoint(value.position) && Number.isFinite(value.width) && Number.isFinite(value.height)
      );
    case 'circle':
      return isPoint(value.center) && Number.isFinite(value.radius);
    default:
      return false;
  }
}

export function sanitizeAnnotations(value: unknown): Annotation[] {
  return Array.isArray(value) ? value.filter(isAnnotation) : [];
}

const WORKSPACE_PREFS_KEY = 'modern_mermaid_workspace_v1';
const SAVED_DIAGRAMS_KEY = 'modern_mermaid_saved_diagrams_v1';

export function loadWorkspacePrefs(): WorkspacePrefs {
  try {
    const raw = globalThis.localStorage?.getItem?.(WORKSPACE_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!isObject(parsed)) return {};
    return {
      ...(parsed as WorkspacePrefs),
      annotations: sanitizeAnnotations(parsed.annotations),
      nodeColors: sanitizeNodeColors(parsed.nodeColors),
    };
  } catch {
    return {};
  }
}

export function saveWorkspacePrefs(prefs: WorkspacePrefs): void {
  try {
    globalThis.localStorage?.setItem?.(WORKSPACE_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function loadSavedDiagrams(): SavedDiagram[] {
  try {
    const raw = globalThis.localStorage?.getItem?.(SAVED_DIAGRAMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedDiagram =>
          isObject(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.code === 'string',
      )
      .map((item) => ({
        ...item,
        annotations: sanitizeAnnotations(item.annotations),
        nodeColors: sanitizeNodeColors(item.nodeColors),
      }));
  } catch {
    return [];
  }
}

/** Returns false when the browser refused the write (quota, private mode). */
export function saveSavedDiagrams(items: SavedDiagram[]): boolean {
  try {
    localStorage.setItem(SAVED_DIAGRAMS_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function uniqueName(name: string, taken: SavedDiagram[]): string {
  const names = new Set(taken.map((item) => item.name.toLowerCase()));
  let candidate = name;
  for (let n = 2; names.has(candidate.toLowerCase()); n++) candidate = `${name} (${n})`;
  return candidate;
}

/**
 * Updates the open diagram when it is saved again under its own name; any other name creates a
 * new entry, so a name collision never overwrites a different diagram.
 */
export function upsertSavedDiagram(
  current: SavedDiagram[],
  draft: Omit<SavedDiagram, 'id' | 'updatedAt'>,
  activeId: string | null,
): { items: SavedDiagram[]; id: string } {
  const now = Date.now();
  const name = draft.name.trim();
  const existing = current.find(
    (item) => item.id === activeId && item.name.toLowerCase() === name.toLowerCase(),
  );
  const id = existing?.id ?? `diagram-${now}-${Math.random().toString(36).slice(2, 7)}`;
  const entry: SavedDiagram = {
    ...draft,
    id,
    name: existing ? name : uniqueName(name, current),
    updatedAt: now,
  };
  return { items: [entry, ...current.filter((item) => item.id !== id)], id };
}

export function deleteSavedDiagram(current: SavedDiagram[], id: string): SavedDiagram[] {
  const next = current.filter((item) => item.id !== id);
  saveSavedDiagrams(next);
  return next;
}
