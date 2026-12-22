import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';

const HOLD_MS = 500;
const TOLERANCE_PX = 10;

interface Press {
  target: Element;
  x: number;
  y: number;
}

/** Touch replacement for right-click: iOS never fires `contextmenu`. */
export function useLongPress(onLongPress: (press: Press) => void) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef<Press | null>(null);
  const fired = useRef(false);

  const cancel = () => {
    clearTimeout(timer.current);
    start.current = null;
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    press: (e: PointerEvent) => {
      cancel();
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      const press = { target: e.target as Element, x: e.clientX, y: e.clientY };
      start.current = press;
      timer.current = setTimeout(() => {
        fired.current = true;
        start.current = null;
        onLongPress(press);
      }, HOLD_MS);
    },
    move: (e: PointerEvent) => {
      const from = start.current;
      if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > TOLERANCE_PX) cancel();
    },
    cancel,
    /** Lifting the finger can click whatever the long press opened under it; only a new press may. */
    capture: {
      onPointerDownCapture: () => {
        fired.current = false;
      },
      onClickCapture: (e: MouseEvent) => {
        if (!fired.current) return;
        e.preventDefault();
        e.stopPropagation();
      },
    },
  };
}
