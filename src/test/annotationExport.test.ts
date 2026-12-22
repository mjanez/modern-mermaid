import { embedAnnotations, growToFit } from '../utils/annotationExport';

const NS = 'http://www.w3.org/2000/svg';

function svg(inner: string, attrs = '') {
  const host = document.createElement('div');
  host.innerHTML = `<svg xmlns="${NS}" ${attrs}>${inner}</svg>`;
  return host.firstElementChild as SVGSVGElement;
}

describe('annotation export', () => {
  it('keeps the size when the annotation is inside and grows it otherwise', () => {
    const box = { x: 0, y: 0, width: 200, height: 100 };
    expect(growToFit(box, { x: 50, y: 40, width: 20, height: 20 })).toEqual(box);
    expect(growToFit(box, { x: -30, y: 40, width: 300, height: 20 })).toEqual({
      x: -42,
      y: 0,
      width: 324,
      height: 100,
    });
  });

  it('embeds the shapes without selection handles and restores the diagram', () => {
    Object.defineProperty(SVGElement.prototype, 'getBBox', {
      configurable: true,
      value: () => ({ x: 90, y: 0, width: 100, height: 10 }),
    });
    const diagram = svg('<rect/>', 'viewBox="0 0 200 100" width="200" height="100" style="max-width: 200px;"');
    const original = diagram.outerHTML;
    const overlay = svg('<g><line data-annotation style="cursor: move"/><circle class="handle"/></g>');

    const restore = embedAnnotations(diagram, overlay);
    expect(diagram.querySelector('g')?.getAttribute('transform')).toBe('translate(100 50)');
    expect(diagram.querySelectorAll('line')).toHaveLength(1);
    expect(diagram.querySelector('circle')).toBeNull();
    expect(diagram.getAttribute('viewBox')).toBe('0 0 302 100');
    expect(diagram.style.maxWidth).toBe('302px');

    restore();
    expect(diagram.outerHTML).toBe(original);
    Reflect.deleteProperty(SVGElement.prototype, 'getBBox');
  });
});
