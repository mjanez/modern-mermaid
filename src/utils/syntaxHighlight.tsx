import React from 'react';

interface HighlightPattern {
  regex: RegExp;
  className: string;
}

interface TokenMatch {
  start: number;
  end: number;
  text: string;
  className: string;
  priority: number;
}

const MERMAID_PATTERNS: HighlightPattern[] = [
  // Strings & bracketed labels / icon identifiers
  {
    regex: /(\[([^[\]]*)\]|\(([^()]*)\)|\{([^{}]*)\}|"([^"]*)"|'([^']*)')/g,
    className: 'text-amber-800 dark:text-[#e0af68]',
  },
  // Diagram type keywords (longer -beta / -v2 variants placed before prefixes)
  {
    regex:
      /\b(architecture-beta|xychart-beta|xyChart|sankey-beta|block-beta|radar-beta|wardley-beta|ishikawa-beta|packet-beta|treemap-beta|agentflow-beta|agentflow|kanban|C4Context|C4Container|C4Component|C4Dynamic|C4Deployment|stateDiagram-v2|stateDiagram|sequenceDiagram|classDiagram|erDiagram|quadrantChart|flowchart|gitGraph|timeline|mindmap|journey|gantt|graph|pie)\b/gi,
    className: 'text-indigo-700 dark:text-[#7aa2f7] font-semibold',
  },
  // Direction, architecture, layout & graph keywords
  {
    regex:
      /\b(TD|TB|BT|RL|LR|group|service|junction|align|row|columns|column|space|in|anchor|component|evolve|pipeline|x-axis|y-axis|axis|curve|max|min|quadrant-1|quadrant-2|quadrant-3|quadrant-4|Person|System_Ext|SystemDb|System|Container|Rel)\b/g,
    className: 'text-teal-700 dark:text-[#73daca] font-medium',
  },
  // Style, block & control keywords
  {
    regex:
      /\b(style|classDef|class|click|subgraph|flow|connector|global|end|participant|actor|deactivate|activate|Note|loop|alt|opt|par|section|title|dateFormat|branch|checkout|merge|commit|root)\b/gi,
    className: 'text-purple-700 dark:text-[#bb9af7] font-medium',
  },
  // Connectors, arrows & port side qualifiers
  {
    regex: /(<-->|-->|---|-\.->|\.-|===>|==>|->|<--|<->|:[RLTB]\b|\b[RLTB]:)/g,
    className: 'text-rose-700 dark:text-[#f7768e] font-medium',
  },
];

const MARKDOWN_PATTERNS: HighlightPattern[] = [
  // Inline code
  {
    regex: /(`[^`]+`)/g,
    className: 'text-amber-800 dark:text-[#e0af68]',
  },
  // Links [label](url)
  {
    regex: /(\[[^\]]+\]\([^)]+\))/g,
    className: 'text-teal-700 dark:text-[#73daca] underline underline-offset-2',
  },
  // Bold **text**
  {
    regex: /(\*\*[^*]+\*\*)/g,
    className: 'text-zinc-900 dark:text-[#eceef4] font-semibold',
  },
  // Italic *text*
  {
    regex: /(\*[^*]+\*)/g,
    className: 'text-purple-700 dark:text-[#bb9af7] italic',
  },
];

function applyPatterns(
  text: string,
  patterns: HighlightPattern[],
  lineIndex: number,
  startKey: number
): React.ReactElement[] {
  if (!text) return [];

  const matches: TokenMatch[] = [];
  patterns.forEach((pattern, priority) => {
    let match: RegExpExecArray | null;
    const regex = new RegExp(pattern.regex);
    while ((match = regex.exec(text)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        className: pattern.className,
        priority,
      });
    }
  });

  matches.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (a.end !== b.end) return b.end - a.end;
    return a.priority - b.priority;
  });

  const filtered: TokenMatch[] = [];
  for (const m of matches) {
    const overlaps = filtered.some((ex) => !(m.end <= ex.start || m.start >= ex.end));
    if (!overlaps) filtered.push(m);
  }
  filtered.sort((a, b) => a.start - b.start);

  const parts: React.ReactElement[] = [];
  let key = startKey;
  let lastIndex = 0;

  for (const m of filtered) {
    if (m.start > lastIndex) {
      parts.push(<span key={`${lineIndex}-${key++}`}>{text.substring(lastIndex, m.start)}</span>);
    }
    parts.push(
      <span key={`${lineIndex}-${key++}`} className={m.className}>
        {m.text}
      </span>
    );
    lastIndex = m.end;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={`${lineIndex}-${key++}`}>{text.substring(lastIndex)}</span>);
  }

  return parts;
}

export function highlightMermaidLine(line: string, lineIndex: number): React.ReactElement {
  const parts: React.ReactElement[] = [];
  let key = 0;

  const commentMatch = line.match(/%%.*$/);
  if (commentMatch && commentMatch.index !== undefined) {
    const beforeComment = line.substring(0, commentMatch.index);
    if (beforeComment) {
      parts.push(...applyPatterns(beforeComment, MERMAID_PATTERNS, lineIndex, key));
      key += 100;
    }
    parts.push(
      <span key={`${lineIndex}-${key++}`} className="text-[#4b7553] dark:text-[#7ca67f] italic">
        {commentMatch[0]}
      </span>
    );
    return <div key={lineIndex}>{parts}</div>;
  }

  parts.push(...applyPatterns(line, MERMAID_PATTERNS, lineIndex, key));
  return <div key={lineIndex}>{parts.length > 0 ? parts : '\u00A0'}</div>;
}

export function highlightMermaidCode(code: string): React.ReactElement[] {
  if (!code) return [];
  return code.split('\n').map((line, idx) => highlightMermaidLine(line, idx));
}

export function highlightMarkdownCode(code: string): React.ReactElement[] {
  if (!code) return [];

  const lines = code.split('\n');
  let fenceLang: string | null = null;

  return lines.map((line, lineIndex) => {
    const fenceMatch = line.match(/^(\s*```)(.*)$/);
    if (fenceMatch) {
      const lang = fenceMatch[2].trim().toLowerCase();
      if (fenceLang === null) {
        fenceLang = lang;
      } else {
        fenceLang = null;
      }
      return (
        <div key={lineIndex}>
          <span className="text-zinc-400 dark:text-[#6f778d]">{fenceMatch[1]}</span>
          {fenceMatch[2] && (
            <span className="text-indigo-700 dark:text-[#7aa2f7] font-medium">{fenceMatch[2]}</span>
          )}
        </div>
      );
    }

    if (fenceLang === 'mermaid') {
      return highlightMermaidLine(line, lineIndex);
    }

    if (fenceLang !== null) {
      return (
        <div key={lineIndex} className="text-zinc-700 dark:text-[#c0caf5]">
          {line || '\u00A0'}
        </div>
      );
    }

    // Markdown headings
    const headingMatch = line.match(/^(#{1,6}\s+)(.*)$/);
    if (headingMatch) {
      return (
        <div key={lineIndex}>
          <span className="text-indigo-700 dark:text-[#7aa2f7] font-semibold">{headingMatch[1]}</span>
          <span className="text-zinc-900 dark:text-[#eceef4] font-semibold">{headingMatch[2]}</span>
        </div>
      );
    }

    // Markdown blockquotes
    const quoteMatch = line.match(/^(\s*>\s?)(.*)$/);
    if (quoteMatch) {
      return (
        <div key={lineIndex} className="text-zinc-500 dark:text-[#9aa0b0] italic">
          <span className="text-rose-700 dark:text-[#f7768e] not-italic">{quoteMatch[1]}</span>
          {applyPatterns(quoteMatch[2], MARKDOWN_PATTERNS, lineIndex, 10)}
        </div>
      );
    }

    // Markdown list bullets
    const listMatch = line.match(/^(\s*(?:[-*+]|\d+\.)\s+)(.*)$/);
    if (listMatch) {
      return (
        <div key={lineIndex}>
          <span className="text-teal-700 dark:text-[#73daca] font-medium">{listMatch[1]}</span>
          {applyPatterns(listMatch[2], MARKDOWN_PATTERNS, lineIndex, 10)}
        </div>
      );
    }

    const parts = applyPatterns(line, MARKDOWN_PATTERNS, lineIndex, 0);
    return <div key={lineIndex}>{parts.length > 0 ? parts : '\u00A0'}</div>;
  });
}
