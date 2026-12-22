# AGENTS.md

Guidance for coding agents working in this repository. To create diagrams with the application instead of changing its code, see [skills/modern-mermaid/SKILL.md](skills/modern-mermaid/SKILL.md).

## Project

Modern Mermaid is a client-side Mermaid editor and previewer. It has no backend: state lives in the URL and in localStorage. It ships as a PWA on GitHub Pages and as a Chrome extension.

Stack: React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, Mermaid 13.0.0-beta.6, Vitest.

## Commands

Requires Node.js 20.19+ or 22.12+.

| Command | Purpose |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Development server at http://localhost:5173 |
| `pnpm lint` | ESLint; must report 0 errors |
| `pnpm test` | Vitest suite |
| `pnpm build` | Type check and production build in `dist/` |
| `pnpm build:extension` | Chrome extension build in `dist-extension/` |
| `pnpm icons:generate` | Regenerate `src/utils/logoIconPack.ts` |

Run lint, test and build before considering a change finished. CI runs all three, after `pnpm install --frozen-lockfile`, on every pull request and on every push to `main`, which then deploys to production, so dependency changes must include the updated `pnpm-lock.yaml`.

## Structure

| Path | Contents |
|---|---|
| `src/App.tsx` | Routing between the editor and the docs |
| `src/components/Layout.tsx` | Owner of the workspace state: code, theme, annotations, node colors |
| `src/components/Preview.tsx` | Mermaid rendering, zoom and pan, image and ASCII export |
| `src/components/Editor.tsx` | Code editor, undo history, autocompletion |
| `src/components/AnnotationLayer.tsx` | Drawing and editing of annotations |
| `src/utils/workspace.ts` | Initial state. Precedence: docs snippet, URL, localStorage |
| `src/utils/storage.ts` | Saved diagrams, preferences and validation of external data |
| `src/utils/compression.ts` | Creation and parsing of share links |
| `src/utils/themes.ts` | Mermaid theme definitions |
| `src/utils/flatThemes.ts` | Themes generated from a palette. Prefer it for new plain themes |
| `src/utils/iconCatalog.ts` | Icon packs, loaded on demand |
| `src/utils/syntaxAutocomplete.ts` | Diagram types and snippets offered by the editor |
| `seo.ts` | Build plugin: metadata, structured data, sitemap and one HTML file per indexable URL |
| `src/examples/*.mmd` | Example templates with `${placeholders}` |
| `src/locales/*.json` | UI strings |
| `src/locales/examples/*.json` | Names and labels that fill the example templates |

## Rules

### Security

- Treat share links and localStorage as untrusted. Pass annotations and node colors through `sanitizeAnnotations` and `sanitizeNodeColors`: node colors are written into a `<style>` element, so an unchecked value allows HTML injection.

### Mermaid 13

- Rendered nodes are identified by `data-id`. They have no DOM `id`, so selectors written for Mermaid 11 do not match.
- Only some diagram types support ASCII output. Handle `UnsupportedFormatError`.
- Do not group Mermaid packages in `manualChunks`. It merges every diagram type into one chunk, which exceeds the PWA precache limit and breaks the build.
- Keep `Preview` and `DocsPage` behind `React.lazy`, and do not import `mermaid` from modules in the initial bundle.

### State

- While a diagram opened from a link is unedited, it must not overwrite the local draft. Changes to code, annotations or node colors go through the `Layout` handlers that call `detachFromUrl`.
- Report failed writes of saved diagrams to the user. `saveSavedDiagrams` returns `false` when the browser rejects the write.

### Interaction

- Use pointer events, not mouse events, for anything on the canvas. Mouse-only handlers do not work on touch screens.

### Localization

- The UI supports `en`, `es`, `pt`, `ja`, `zh-CN` and `zh-TW`. Add each new string to all six files in `src/locales/` and to the `Translation` type in `src/utils/i18n.ts`.
- To add an example: create `src/examples/<id>.mmd`, add its name and labels to all six files in `src/locales/examples/`, and register the id in `src/utils/examples.ts`.

### Search engines

- GitHub Pages has no SPA fallback: a route without an entry in `PAGES` in `seo.ts` returns 404 when opened directly.
- Do not add ratings or reviews to the structured data unless they come from real users.

### Code style

- Style with Tailwind utility classes and support both light and dark mode.
- Avoid `any`. Comment only what the code cannot explain by itself.
- Add a test in `src/test/` for new parsing, storage or geometry logic.

### Commits

- Use Conventional Commits with a scope, for example `feat(editor): ...`, and keep one concern per commit.
