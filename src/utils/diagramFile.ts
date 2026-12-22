const MAX_FILE_BYTES = 1_000_000;

/** Returns the diagram source in a dropped file, or null when it holds none. */
export function extractDiagram(fileName: string, content: string): string | null {
  const text = content.replace(/\r\n?/g, '\n');
  if (/\.(md|markdown)$/i.test(fileName)) {
    const block = text.match(/^[ \t]*(`{3,}|~{3,})[ \t]*mermaid\b[^\n]*\n([\s\S]*?)^[ \t]*\1/m);
    return block?.[2].trimEnd() || null;
  }
  if (/\.(mmd|mermaid|txt)$/i.test(fileName)) return text.trimEnd() || null;
  return null;
}

export async function readDiagramFile(file: File): Promise<string | null> {
  if (file.size > MAX_FILE_BYTES) return null;
  return extractDiagram(file.name, await file.text());
}
