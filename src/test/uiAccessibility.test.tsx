import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import mermaid from 'mermaid';
import { LanguageProvider } from '../contexts/LanguageContext';
import ConfirmDialog from '../components/ConfirmDialog';
import ResizableDivider from '../components/ResizableDivider';
import ExampleSelector from '../components/ExampleSelector';
import Toolbar from '../components/Toolbar';
import { DIAGRAM_TYPE_DOCS } from '../utils/docsData';
import { translations, type Language } from '../utils/i18n';
import { mermaidIconsReady } from '../utils/mermaidIcons';

const renderWithProviders = (ui: React.ReactElement) =>
  render(<LanguageProvider>{ui}</LanguageProvider>);

describe('UI/UX, Accessibility & Docs Catalog', () => {
  it('ConfirmDialog renders accessible modal attributes and closes on Escape', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    renderWithProviders(
      <ConfirmDialog
        isOpen={true}
        title="Clear diagram"
        message="This cannot be undone"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Clear diagram')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('ResizableDivider supports keyboard arrow resizing and double-click reset', () => {
    const onResize = vi.fn();

    renderWithProviders(
      <ResizableDivider onResize={onResize} currentWidth={40} defaultWidth={30} />,
    );

    const sep = screen.getByRole('separator');
    expect(sep).toHaveAttribute('aria-valuenow', '40');

    fireEvent.keyDown(sep, { key: 'ArrowRight' });
    expect(onResize).toHaveBeenCalledWith(42);

    fireEvent.keyDown(sep, { key: 'ArrowLeft', shiftKey: true });
    expect(onResize).toHaveBeenCalledWith(35);

    fireEvent.doubleClick(sep);
    expect(onResize).toHaveBeenCalledWith(30);
  });

  it('ExampleSelector filters examples by search query and guards dirty edits with confirmation', () => {
    const onSelectExample = vi.fn();

    renderWithProviders(
      <ExampleSelector
        onSelectExample={onSelectExample}
        currentCode="flowchart TD\n  CustomNode --> Edited"
        defaultCode="graph TD\n  A --> B"
      />,
    );

    // Open menu
    fireEvent.click(screen.getByRole('button'));
    const searchInput = screen.getByRole('textbox');
    fireEvent.change(searchInput, { target: { value: 'Cosmos' } });
    fireEvent.change(searchInput, { target: { value: 'Cloud' } });

    const menuItems = screen.getAllByRole('menuitem');
    expect(menuItems.length).toBeGreaterThan(0);

    // Clicking an example while editor has custom unsaved code opens confirmation dialog first
    fireEvent.click(menuItems[0]);
    expect(onSelectExample).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('Toolbar renders grouped Light/Dark theme swatches, code copy options, and .mmd export', () => {
    const onCopyCode = vi.fn();
    const onDownloadMmd = vi.fn();

    renderWithProviders(
      <Toolbar
        currentTheme="linearLight"
        onThemeChange={vi.fn()}
        onDownload={vi.fn()}
        onDownloadSvg={vi.fn()}
        onDownloadMmd={onDownloadMmd}
        onCopy={vi.fn()}
        onCopyCode={onCopyCode}
        onShare={vi.fn()}
        selectedBackground="default"
        onBackgroundChange={vi.fn()}
        selectedFont="default"
        onFontChange={vi.fn()}
        selectedTool="select"
        onSelectTool={vi.fn()}
        onClearAnnotations={vi.fn()}
        annotationCount={0}
      />,
    );

    // Theme listbox shows Light and Dark groups
    fireEvent.click(screen.getByTitle('Linear Light'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option').length).toBeGreaterThanOrEqual(20);

    // Copy menu triggers raw and markdown copy
    fireEvent.click(screen.getByText(/Copy|Copiar|コピー|复制|複製/));
    const copyMenus = screen.getAllByRole('menuitem');
    expect(copyMenus.length).toBe(4);
    fireEvent.click(copyMenus[2]);
    expect(onCopyCode).toHaveBeenCalledWith('raw');

    // Export menu triggers .mmd export
    fireEvent.click(screen.getByText(/Export|Exportar|エクスポート|导出|匯出/));
    const exportMenus = screen.getAllByRole('menuitem');
    fireEvent.click(exportMenus[exportMenus.length - 1]);
    expect(onDownloadMmd).toHaveBeenCalledTimes(1);
  });

  it('provides localized descriptions and valid Mermaid v13 snippets for all DIAGRAM_TYPE_DOCS entries', async () => {
    await mermaidIconsReady;
    const langs: Language[] = ['en', 'es', 'pt', 'ja', 'zh-CN', 'zh-TW'];

    for (const doc of DIAGRAM_TYPE_DOCS) {
      for (const lang of langs) {
        const desc = translations[lang][doc.descKey];
        expect(desc && desc.trim().length > 0, `${doc.id} missing ${doc.descKey} in ${lang}`).toBe(
          true,
        );
      }
      const parsed = await mermaid.parse(doc.snippet);
      expect(parsed, `Docs snippet failed to parse: ${doc.id}`).toBeTruthy();
    }
  });
});
