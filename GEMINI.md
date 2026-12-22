# Modern Mermaid - Project Overview

A modern, powerful, and beautiful Mermaid.js diagram editor and previewer built with React 19 and Tailwind CSS 4.

## 🚀 Quick Start

### Prerequisites
- Node.js 20.19+ or 22.12+
- pnpm (recommended), npm, or yarn

### Key Commands
- `pnpm install`: Install dependencies.
- `pnpm dev`: Start development server at `http://localhost:5173`.
- `pnpm build`: Build for production (runs `tsc` and `vite build`).
- `pnpm lint`: Run ESLint check (0 errors; enforced in CI).
- `pnpm test`: Run the Vitest suite.
- `pnpm preview`: Preview production build locally.

## 🛠 Tech Stack
- **UI Framework**: React 19.2
- **Language**: TypeScript 5.9
- **Build Tool**: Vite 7.2
- **Styling**: Tailwind CSS 4.1
- **Diagrams**: Mermaid.js 13.0.0-beta.6 (nodes carry `data-id`, not DOM ids)
- **Icons**: Lucide React
- **Export**: html-to-image

## 🏗 Architecture

### Directory Structure
- `src/components/`: Modular UI components (Editor, Preview, Toolbar, etc.).
- `src/contexts/`: React Contexts for global state (Dark Mode, Language).
- `src/hooks/`: Custom React hooks (Analytics).
- `src/examples/*.mmd`: One template per example; `${placeholders}` are filled from `src/locales/examples/*.json`.
- `src/locales/*.json`: UI strings for the 6 languages.
- `src/utils/`: Core logic and configurations (Themes, i18n, Fonts, Compression).
- `src/types/`: TypeScript type definitions.
- `public/`: Static assets and PWA icons.
- `docs/`: Documentation and screenshots.

### Key Files
- `src/main.tsx`: Application entry point.
- `src/App.tsx`: Root component with providers.
- `src/utils/themes.ts`: Configuration for 25+ professional Mermaid themes.
- `src/utils/i18n.ts`: `Translation` type and loader for the locale files.
- `src/utils/workspace.ts`: Initial state, by precedence: docs snippet, URL, localStorage.
- `src/utils/storage.ts`: Saved diagrams and preferences; also validates data coming from shared URLs.
- `src/utils/iconCatalog.ts`: Icon packs shared by the editor and the docs, loaded on demand.
- `src/utils/syntaxAutocomplete.ts`: Diagram types and snippets suggested in the editor.
- `src/utils/compression.ts`: URL state compression using `lz-string`.

## 🎨 Development Conventions

### Styling
- **Tailwind CSS 4**: Uses the new `@tailwindcss/vite` plugin. Favor utility classes for all styling.
- **Theming**: Mermaid themes are customized via `themeVariables` and `themeCSS` in `src/utils/themes.ts`.

### Components
- Use functional components and React 19 features.
- Components should be modular and kept in `src/components/`.

### Code Splitting
- `Preview` (Mermaid, html-to-image) and `DocsPage` load with `React.lazy`. Do not group Mermaid in `manualChunks`: it would merge every diagram type into one chunk.

### State Management
- Local state for component-specific logic.
- React Context for global app state (Theme, Language).
- URL-based state for sharing diagrams (compressed using LZ-string).

### Internationalization
- Add user-facing strings to every `src/locales/*.json` and to the `Translation` type in `src/utils/i18n.ts`; they are accessed via the `LanguageContext`.

## 🖼 Features
- **25+ Professional Themes**: Linear, Ghibli, Brutalist, Cyberpunk, etc.
- **Powerful Editor**: Syntax highlighting, auto-completion, and resizable panels.
- **Advanced Export**: High-quality PNG/JPG export with custom resolutions.
- **Annotation Tools**: Drawing tools (arrows, shapes, text) on top of diagrams.
- **Interactive Preview**: Live rendering with zoom/pan and auto-scaling.
