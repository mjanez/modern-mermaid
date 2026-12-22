import type { Point } from '../types/annotation';

export const MIN_SCALE = 0.2;
export const MAX_SCALE = 5;

export const clampScale = (scale: number): number =>
  Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));

export interface PinchStart {
  points: [Point, Point];
  scale: number;
  position: Point;
}

const midpoint = ([a, b]: [Point, Point]): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = ([a, b]: [Point, Point]): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Keeps the canvas point that was under the fingers under them while they move and spread. */
export function applyPinch(
  start: PinchStart,
  points: [Point, Point],
  center: Point,
): { scale: number; position: Point } {
  const scale = clampScale(start.scale * (distance(points) / Math.max(1, distance(start.points))));
  const ratio = scale / start.scale;
  const from = midpoint(start.points);
  const to = midpoint(points);
  return {
    scale,
    position: {
      x: to.x - center.x - (from.x - center.x - start.position.x) * ratio,
      y: to.y - center.y - (from.y - center.y - start.position.y) * ratio,
    },
  };
}
