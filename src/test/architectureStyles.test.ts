import { getArchitectureGroupStyles } from '../utils/architectureStyles';

describe('architecture group styles', () => {
  it('renders visible rounded group boxes and polished icons using the selected theme colors', () => {
    const styles = getArchitectureGroupStyles({
      primaryColor: '#ffffff',
      secondaryColor: '#f4f4f5',
      lineColor: '#52525b',
    });

    expect(styles).toContain('.architecture-group > .node-bkg');
    expect(styles).toContain('fill: #f4f4f5 !important');
    expect(styles).toContain('stroke: #52525b !important');
    expect(styles).toContain('stroke-dasharray: none !important');
    expect(styles).toContain('rx: 12px');
    expect(styles).toContain('.architecture-service rect[width="80"][height="80"]');
    expect(styles).toContain('.architecture-edges .edge');
  });
});
