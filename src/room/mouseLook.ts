export type MouseMode = 'free' | 'captured' | 'blocked';

// Only the browser can confine the cursor. Never rotate with a free pointer,
// even if the host denies Pointer Lock or releases it without a key event.
export function mouseLook(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  onChange: (mode: MouseMode) => void,
  rotate: (dx: number, dy: number) => void
) {
  let requested = false;
  const captured = () => document.pointerLockElement === canvas;

  function stop() {
    requested = false;
    if (captured()) document.exitPointerLock();
  }

  function denied() {
    if (!requested || signal.aborted) return;
    requested = false;
    onChange('blocked');
  }

  document.addEventListener(
    'pointerlockchange',
    () => {
      // A request may finish after the visitor has opened a dialog.
      if (captured() && !requested) return stop();
      requested = false;
      onChange(captured() ? 'captured' : 'free');
    },
    { signal }
  );
  document.addEventListener('pointerlockerror', denied, { signal });
  document.addEventListener(
    'mousemove',
    (event) => {
      if (captured()) rotate(event.movementX, event.movementY);
    },
    { signal }
  );
  signal.addEventListener('abort', stop, { once: true });

  return {
    get active() {
      return captured();
    },
    start() {
      if (requested || captured()) return;
      canvas.focus({ preventScroll: true });
      requested = true;
      if (!canvas.requestPointerLock) return denied();
      try {
        canvas.requestPointerLock()?.catch(denied);
      } catch {
        denied();
      }
    },
    stop,
  };
}
