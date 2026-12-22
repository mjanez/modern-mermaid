export interface SyntaxSuggestion {
  label: string;
  insert: string;
  /** Caret offset inside "insert". */
  caret: number;
}

export const DIAGRAM_TYPES = [
  'flowchart TD',
  'flowchart LR',
  'sequenceDiagram',
  'classDiagram',
  'stateDiagram-v2',
  'erDiagram',
  'architecture-beta',
  'agentflow LR',
  'gantt',
  'pie',
  'gitGraph',
  'mindmap',
  'timeline',
  'quadrantChart',
  'xychart-beta',
  'journey',
  'sankey-beta',
  'kanban',
  'block-beta',
  'C4Context',
  'radar-beta',
  'wardley-beta',
  'ishikawa-beta',
];

// "|" marks where the caret lands.
const FLOWCHART_SNIPPETS = {
  subgraph: 'subgraph |\n\nend',
  classDef: 'classDef | fill:#eef2ff,stroke:#4f46e5',
  style: 'style | fill:#eef2ff,stroke:#4f46e5',
  direction: 'direction LR|',
};

export const SNIPPETS: Record<string, Record<string, string>> = {
  flowchart: FLOWCHART_SNIPPETS,
  graph: FLOWCHART_SNIPPETS,
  sequenceDiagram: {
    participant: 'participant |',
    actor: 'actor |',
    loop: 'loop |\n\nend',
    alt: 'alt |\n\nelse\n\nend',
    opt: 'opt |\n\nend',
    par: 'par |\n\nand\n\nend',
    'Note over': 'Note over |: ',
    autonumber: 'autonumber|',
  },
  'architecture-beta': {
    group: 'group |(cloud)[Group]',
    service: 'service |(server)[Service]',
    junction: 'junction |',
  },
  agentflow: {
    flow: 'flow |["Flow"]\n\nend',
    connector: 'connector |["Tool"]',
  },
  classDiagram: {
    class: 'class | {\n\n}',
    namespace: 'namespace | {\n\n}',
  },
  stateDiagram: {
    state: 'state | {\n\n}',
    note: 'note right of |\n\nend note',
  },
  gantt: {
    section: 'section |',
    title: 'title |',
    dateFormat: 'dateFormat YYYY-MM-DD|',
  },
  journey: { section: 'section |', title: 'title |' },
  timeline: { section: 'section |', title: 'title |' },
  gitGraph: {
    commit: 'commit id: "|"',
    branch: 'branch |',
    checkout: 'checkout |',
    merge: 'merge |',
  },
};

function findHeader(code: string): { start: number; text: string } | null {
  const frontmatter = code.match(/^\s*---\n[\s\S]*?\n---[ \t]*(?:\n|$)/);
  let start = frontmatter?.[0].length ?? 0;
  for (const line of code.slice(start).split('\n')) {
    if (line.trim() && !line.trim().startsWith('%%')) return { start, text: line.trim() };
    start += line.length + 1;
  }
  return null;
}

function expand(label: string, template: string, indent: string): SyntaxSuggestion {
  const body = template
    .split('\n')
    .map((line, i) => (i === 0 ? line : line ? indent + line : `${indent}  `))
    .join('\n');
  return { label, insert: body.replace('|', ''), caret: body.indexOf('|') };
}

/** Suggests a diagram type on the first line and that diagram's keywords on the rest. */
export function getSyntaxSuggestions(
  code: string,
  cursor: number,
): { items: SyntaxSuggestion[]; replaceStart: number } | null {
  if (cursor < code.length && code[cursor] !== '\n') return null;
  const lineStart = cursor === 0 ? 0 : code.lastIndexOf('\n', cursor - 1) + 1;
  const word = code.slice(lineStart, cursor).match(/^(\s*)([a-z][\w-]*)$/i);
  const header = findHeader(code);
  if (!word || !header) return null;

  const [, indent, typed] = word;
  const query = typed.toLowerCase();
  const matches = (label: string) => label.toLowerCase().startsWith(query);
  const replaceStart = lineStart + indent.length;

  if (header.start === lineStart) {
    // Enter on a complete type name must still insert a newline.
    if (DIAGRAM_TYPES.some((type) => type.toLowerCase() === query)) return null;
    const items = DIAGRAM_TYPES.filter(matches).map((type) => ({
      label: type,
      insert: type,
      caret: type.length,
    }));
    return items.length ? { items, replaceStart } : null;
  }

  if (query.length < 2) return null;
  const family = Object.keys(SNIPPETS).find((key) => header.text.startsWith(key));
  if (!family) return null;
  const items = Object.entries(SNIPPETS[family])
    .filter(([label]) => matches(label))
    .map(([label, template]) => expand(label, template, indent));
  return items.length ? { items, replaceStart } : null;
}
