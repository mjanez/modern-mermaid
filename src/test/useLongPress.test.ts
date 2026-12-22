import type { MouseEvent, PointerEvent } from 'react';
import { renderHook } from '@testing-library/react';
import { useLongPress } from '../hooks/useLongPress';

const pointer = (x: number, y: number, extra = {}) =>
  ({ pointerType: 'touch', isPrimary: true, target: document.body, clientX: x, clientY: y, ...extra }) as unknown as PointerEvent;

describe('useLongPress', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = () => {
    const onLongPress = vi.fn();
    const { result } = renderHook(() => useLongPress(onLongPress));
    return { onLongPress, handlers: result.current };
  };

  it('fires after holding, tolerates a trembling finger and swallows the click that follows', () => {
    const { onLongPress, handlers } = setup();
    handlers.press(pointer(100, 100));
    handlers.move(pointer(104, 103));
    vi.advanceTimersByTime(600);
    expect(onLongPress).toHaveBeenCalledExactlyOnceWith({ target: document.body, x: 100, y: 100 });

    const stopPropagation = vi.fn();
    const click = { stopPropagation, preventDefault: vi.fn() } as unknown as MouseEvent;
    handlers.capture.onClickCapture(click);
    expect(stopPropagation).toHaveBeenCalledTimes(1);
    handlers.capture.onPointerDownCapture();
    handlers.capture.onClickCapture(click);
    expect(stopPropagation).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a pan', (h: ReturnType<typeof useLongPress>) => h.move(pointer(130, 100))],
    ['a tap', (h: ReturnType<typeof useLongPress>) => h.cancel()],
    ['a second finger', (h: ReturnType<typeof useLongPress>) => h.press(pointer(200, 100, { isPrimary: false }))],
  ])('ignores %s', (_name, interrupt) => {
    const { onLongPress, handlers } = setup();
    handlers.press(pointer(100, 100));
    interrupt(handlers);
    vi.advanceTimersByTime(600);
    expect(onLongPress).not.toHaveBeenCalled();
  });

  it('leaves the mouse to the context menu', () => {
    const { onLongPress, handlers } = setup();
    handlers.press(pointer(100, 100, { pointerType: 'mouse' }));
    vi.advanceTimersByTime(600);
    expect(onLongPress).not.toHaveBeenCalled();
  });
});
