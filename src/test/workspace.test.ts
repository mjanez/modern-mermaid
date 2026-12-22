import mermaid from 'mermaid';
import { extractDiagram } from '../utils/diagramFile';
import { generateShareURL, parseShareURL } from '../utils/compression';
import {
  loadSavedDiagrams,
  sanitizeAnnotations,
  sanitizeNodeColors,
  saveSavedDiagrams,
  saveWorkspacePrefs,
  upsertSavedDiagram,
} from '../utils/storage';
import { DIAGRAM_TYPES, getSyntaxSuggestions, SNIPPETS } from '../utils/syntaxAutocomplete';
import { applyPinch, MAX_SCALE } from '../utils/viewport';
import { loadInitialWorkspace } from '../utils/workspace';
import type { Annotation } from '../types/annotation';

const arrow: Annotation = {
  id: 'a1',
  type: 'arrow',
  color: '#123456',
  strokeWidth: 3,
  start: { x: 0, y: 0 },
  end: { x: 10, y: 5 },
};
const nodeColors = { Alfa: { fill: '#ff0000', stroke: '#990000' } };
const options = { language: 'en', isDarkMode: false, defaultCode: 'graph TD' } as const;

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
  window.history.replaceState({}, '', '/');
});
afterEach(() => vi.unstubAllGlobals());

describe('workspace persistence and sharing', () => {
  it('restores what was remembered, and a shared link wins over it', () => {
    saveWorkspacePrefs({ theme: 'nord', exportScale: 2, annotations: [arrow], nodeColors });
    expect(loadInitialWorkspace(options)).toMatchObject({
      theme: 'nord',
      exportScale: 2,
      annotations: [arrow],
      nodeColors,
      fromUrl: false,
    });

    const url = generateShareURL({ code: 'pie', theme: 'ghibli', nodeColors });
    window.history.replaceState({}, '', url);
    expect(loadInitialWorkspace(options)).toMatchObject({
      code: 'pie',
      theme: 'ghibli',
      annotations: [],
      nodeColors,
      fromUrl: true,
    });
  });

  it('round-trips annotations through the URL', () => {
    window.history.replaceState({}, '', generateShareURL({ code: 'pie', annotations: [arrow] }));
    expect(parseShareURL()?.annotations).toEqual([arrow]);
  });

  it('drops shared values that could inject markup or crash the canvas', () => {
    const evil = '</style><img src=x onerror=alert(1)>';
    expect(
      sanitizeNodeColors({
        A: { fill: evil, stroke: '#000' },
        [evil]: { fill: '#fff', stroke: '#000' },
        B: { fill: '#fff', stroke: '#000' },
      }),
    ).toEqual({ B: { fill: '#fff', stroke: '#000' } });
    expect(sanitizeAnnotations([arrow, { ...arrow, start: undefined }, null, 'x'])).toEqual([arrow]);
  });

  it('never overwrites a different saved diagram that has the same name', () => {
    const draft = {
      name: 'Plan',
      code: 'one',
      theme: 'nord' as const,
      backgroundId: 'default',
      fontId: 'default',
      annotations: [],
      nodeColors: {},
    };
    const first = upsertSavedDiagram([], draft, null);
    const second = upsertSavedDiagram(first.items, { ...draft, code: 'two' }, null);
    expect(second.items.map((d) => d.name)).toEqual(['Plan (2)', 'Plan']);
    const updated = upsertSavedDiagram(second.items, { ...draft, code: 'three' }, first.id);
    expect(updated.items).toHaveLength(2);
    expect(updated.items[0]).toMatchObject({ id: first.id, code: 'three' });
    saveSavedDiagrams(updated.items);
    expect(loadSavedDiagrams()).toEqual(updated.items);
  });
});

describe('editor helpers', () => {
  it('extracts the first mermaid block of a Markdown file', () => {
    const md = '# T\r\n```js\r\nx\r\n```\r\n```mermaid\r\npie\r\n  "a": 1\r\n```\r\n';
    expect(extractDiagram('a.md', md)).toBe('pie\n  "a": 1');
    expect(extractDiagram('a.md', '# nothing')).toBeNull();
    expect(extractDiagram('a.mmd', 'graph TD\n')).toBe('graph TD');
    expect(extractDiagram('a.png', 'graph TD')).toBeNull();
  });

  it('suggests types on the first line and snippets for that type below it', () => {
    const labels = (code: string) =>
      getSyntaxSuggestions(code, code.length)?.items.map((i) => i.label) ?? [];
    expect(labels('seq')).toEqual(['sequenceDiagram']);
    expect(labels('%% note\nsank')).toEqual(['sankey-beta']);
    expect(labels('gantt')).toEqual([]);
    expect(labels('architecture-beta\n  se')).toEqual(['service']);
    expect(labels('flowchart LR\n  en')).toEqual([]);
    const sub = getSyntaxSuggestions('flowchart LR\n  sub', 18)?.items[0];
    expect(sub).toEqual({ label: 'subgraph', insert: 'subgraph \n    \n  end', caret: 9 });
  });

  it('only suggests types and snippets Mermaid knows', () => {
    for (const type of DIAGRAM_TYPES) expect(() => mermaid.detectType(type), type).not.toThrow();
    for (const [family, snippets] of Object.entries(SNIPPETS)) {
      for (const template of Object.values(snippets)) {
        expect(template.split('|'), `${family}: ${template}`).toHaveLength(2);
      }
    }
  });
});

it('pinch keeps the point under the fingers in place', () => {
  const start = {
    points: [{ x: 100, y: 100 }, { x: 200, y: 100 }] as [
      { x: number; y: number },
      { x: number; y: number },
    ],
    scale: 1,
    position: { x: 0, y: 0 },
  };
  const center = { x: 0, y: 0 };
  const next = applyPinch(start, [{ x: 50, y: 100 }, { x: 250, y: 100 }], center);
  expect(next).toEqual({ scale: 2, position: { x: -150, y: -100 } });
  expect(applyPinch(start, [{ x: 0, y: 0 }, { x: 9999, y: 0 }], center).scale).toBe(MAX_SCALE);
});
