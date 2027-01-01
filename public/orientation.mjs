import { el, button } from './dom.mjs';
import { bindDrag } from './drag.mjs';

const views = ['Front','Right','Back','Left'];
const normalize = n => ((Math.round(n) % 360) + 360) % 360;
export function describeAngle(degrees) {
  const angle = normalize(degrees);
  return views[angle / 90] || ['Front right','Back right','Back left','Front left'][Math.floor(angle / 90)] + ' · ' + angle + '°';
}

// Horizontal orbit only. Feed camera changes back through setAngle without firing onInput.
export function createOrientation({ label, angle = 0, disabled = false, onInput }) {
  const root = el('div', 'atlas-orientation');
  const dial = el('div', 'atlas-orbit');
  dial.setAttribute('role', 'slider');
  dial.setAttribute('aria-label', label);
  dial.setAttribute('aria-valuemin', '0');
  dial.setAttribute('aria-valuemax', '359');
  dial.setAttribute('aria-disabled', String(disabled));
  dial.tabIndex = disabled ? -1 : 0;
  const cube = el('div', 'atlas-orbit-cube');
  cube.setAttribute('aria-hidden', 'true');
  const selectors = el('div', 'atlas-views');
  for (const [i, name] of views.entries()) {
    const face = el('span', '', name);
    face.style.transform = 'rotateY(' + i * 90 + 'deg) translateZ(2.6rem)';
    cube.append(face);
    const snap = button(name, () => apply(i * 90));
    snap.disabled = disabled;
    selectors.append(snap);
  }
  const readout = el('output');
  dial.append(cube);
  root.append(dial, readout, selectors);
  function setAngle(degrees) {
    angle = normalize(degrees);
    cube.style.transform = 'rotateX(-18deg) rotateY(' + -angle + 'deg)';
    dial.setAttribute('aria-valuenow', String(angle));
    dial.setAttribute('aria-valuetext', describeAngle(angle));
    readout.textContent = describeAngle(angle);
    Array.from(selectors.children).forEach((el, i) => el.setAttribute('aria-pressed', String(i * 90 === angle)));
  }
  function apply(next) { setAngle(next); onInput?.(angle); }
  if (!disabled) {
    bindDrag(dial, {
      start(e) { dial.focus({ preventScroll: true }); return { x: e.clientX, angle }; },
      move(start, e) { apply(start.angle - (e.clientX - start.x)); },
      finish(start, cancelled) { if (cancelled) apply(start.angle); }
    });
    dial.addEventListener('dblclick', () => apply(0));
    dial.addEventListener('keydown', e => {
      const step = e.shiftKey ? 1 : 15;
      const next = { ArrowLeft: angle - step, ArrowDown: angle - step, ArrowRight: angle + step,
        ArrowUp: angle + step, PageUp: angle + 45, PageDown: angle - 45, Home: 0, End: 359 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      apply(next);
    });
  }
  setAngle(angle);
  return { root, setAngle };
}
