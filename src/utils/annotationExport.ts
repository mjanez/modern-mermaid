export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MARGIN = 12;

/** Grows `box` just enough to contain `inner` plus a margin. */
export function growToFit(box: Box, inner: Box): Box {
  const x = Math.min(box.x, inner.x - MARGIN);
  const y = Math.min(box.y, inner.y - MARGIN);
  return {
    x,
    y,
    width: Math.max(box.x + box.width, inner.x + inner.width + MARGIN) - x,
    height: Math.max(box.y + box.height, inner.y + inner.height + MARGIN) - y,
  };
}

/**
 * Copies the annotations into the diagram SVG, enlarging it when they fall outside.
 * Returns a function that restores the SVG.
 */
export function embedAnnotations(diagram: SVGSVGElement, overlay: SVGSVGElement | null): () => void {
  const shapes = overlay?.querySelectorAll('[data-annotation]') ?? [];
  const [x, y, width, height] = (diagram.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number);
  if (shapes.length === 0 || !Number.isFinite(height)) return () => {};

  // Annotation coordinates start at the center of the diagram
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('transform', `translate(${centerX} ${centerY})`);
  shapes.forEach((shape) => {
    const copy = shape.cloneNode(true) as Element;
    ['class', 'style', 'data-annotation'].forEach((name) => copy.removeAttribute(name));
    group.appendChild(copy);
  });
  diagram.appendChild(group);

  const bounds = group.getBBox();
  const box = growToFit(
    { x, y, width, height },
    { x: bounds.x + centerX, y: bounds.y + centerY, width: bounds.width, height: bounds.height },
  );
  const resized = {
    viewBox: `${box.x} ${box.y} ${box.width} ${box.height}`,
    width: String(box.width),
    height: String(box.height),
  };
  const { maxWidth } = diagram.style;
  const previous = Object.keys(resized).map((name) => [name, diagram.getAttribute(name)] as const);
  Object.entries(resized).forEach(([name, value]) => diagram.setAttribute(name, value));
  // Mermaid caps the SVG at the original diagram width
  diagram.style.maxWidth = `${box.width}px`;

  return () => {
    group.remove();
    diagram.style.maxWidth = maxWidth;
    previous.forEach(([name, value]) => {
      if (value === null) diagram.removeAttribute(name);
      else diagram.setAttribute(name, value);
    });
  };
}
