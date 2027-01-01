// Only one pointer owns a gesture. All listeners live on the control, except
// for the temporary cancellation hooks while the pointer is held.
export function bindDrag(target, { start, move, finish }) {
  let active;
  function end(cancelled, event) {
    if (!active || (event && event.pointerId !== active.id)) return;
    const { id, data, abort } = active;
    active = null;
    abort.abort();
    if (target.hasPointerCapture(id)) target.releasePointerCapture(id);
    finish?.(data, cancelled, event);
  }
  const cancel = () => end(true);
  target.addEventListener('pointerdown', event => {
    if (active || !event.isPrimary || event.button !== 0 || target.matches(':disabled')) return;
    const data = start(event);
    if (data === false) return;
    const abort = new AbortController();
    const { signal } = abort;
    active = { id: event.pointerId, data, abort };
    target.setPointerCapture(event.pointerId);
    window.addEventListener('blur', cancel, { signal });
    // Cancel the gesture before its enclosing mobile sheet handles Escape.
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    }, { signal, capture:true });
    document.addEventListener('visibilitychange', cancel, { signal });
    // A removed control loses capture to the document.
    document.addEventListener('lostpointercapture', e => {
      if (e.target === target || !target.isConnected) end(true, e);
    }, { signal, capture: true });
  });
  target.addEventListener('pointermove', event => {
    if (active?.id === event.pointerId) move?.(active.data, event);
  });
  target.addEventListener('pointerup', event => end(false, event));
  target.addEventListener('pointercancel', event => end(true, event));
  return cancel;
}
