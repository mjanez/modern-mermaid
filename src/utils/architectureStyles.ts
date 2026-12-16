import type { MermaidConfig } from 'mermaid';

export function getArchitectureGroupStyles(
  themeVariables: MermaidConfig['themeVariables'] | undefined,
): string {
  const fill = themeVariables?.secondaryColor ?? themeVariables?.primaryColor ?? '#ffffff';
  const stroke = themeVariables?.lineColor ?? themeVariables?.primaryBorderColor ?? '#64748b';

  return `
  .architecture-group > .node-bkg {
    fill: ${fill} !important;
    fill-opacity: 0.06 !important;
    stroke: ${stroke} !important;
    stroke-width: 1.75px !important;
    stroke-dasharray: none !important;
    rx: 12px;
    ry: 12px;
  }
  .architecture-group > .architecture-service-label text {
    font-weight: 600 !important;
  }
  .architecture-service .architecture-service-label text {
    font-weight: 500 !important;
  }
  .architecture-service rect[width="80"][height="80"],
  .architecture-group > g rect[width="80"][height="80"] {
    rx: 14px;
    ry: 14px;
  }
  .architecture-edges .edge {
    stroke-width: 1.75px !important;
    stroke-linecap: round;
    stroke-linejoin: round;
  }`;
}
