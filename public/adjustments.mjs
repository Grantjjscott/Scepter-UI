import { el, button } from './dom.mjs';
import { createNumberField, createRangeField } from './inputs.mjs';
import { bindDrag } from './drag.mjs';

function quantize(n, { min, max, step }) {
  const snapped = min + Math.round((n - min) / step) * step;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(10))));
}

// Each axis is an ordinary number field too, including native step validation.
function axisField(spec, disabled, edit, commit) {
  const field = createNumberField({ ...spec, disabled, onInput: undefined });
  const input = field.querySelector('input');
  input.addEventListener('input', () => {
    if (input.value !== '' && input.validity.valid) edit(input.valueAsNumber);
  });
  input.addEventListener('change', commit);
  input.addEventListener('blur', () => {
    if (input.value === '' || !input.validity.valid) commit();
  });
  return { field, input };
}

export function createXYPad({ id, label, x, y, disabled = false, onInput, onChange }) {
  const root = el('div', 'atlas-xy');
  const pad = el('div', 'atlas-xy-pad');
  pad.tabIndex = disabled ? -1 : 0;
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', label);
  pad.setAttribute('aria-disabled', String(disabled));
  const hint = el('span', 'atlas-control-sr', 'Use arrow keys to adjust both axes. Home resets both values.');
  hint.id = id + '-hint';
  pad.setAttribute('aria-describedby', hint.id);
  const point = el('span', 'atlas-xy-point');
  const axes = [x, y].map((axis, i) => ({
    min: -100, max: 100, step: 1, value: 0, ...axis, id: id + (i ? '-y' : '-x')
  }));
  const values = axes.map(a => quantize(a.value, a));
  const read = () => ({ x: values[0], y: values[1] });
  const fields = axes.map((a, i) => axisField(a, disabled, n => {
    values[i] = n;
    paint(i);
    onInput?.(read());
  }, commit));
  const announcement = el('output', 'atlas-control-sr');
  function paint(editing) {
    fields.forEach(({ input }, i) => {
      if (editing !== i) input.value = values[i];
      const a = axes[i];
      const pct = (values[i] - a.min) / (a.max - a.min) * 100;
      point.style[i ? 'bottom' : 'left'] = pct + '%';
    });
  }
  function setValue({ x, y }) {
    values[0] = quantize(x, axes[0]);
    values[1] = quantize(y, axes[1]);
    paint();
  }
  function commit() {
    paint();
    announcement.textContent = axes.map((a, i) => a.label + ' ' + values[i]).join(', ');
    onChange?.(read());
  }
  function project(e) {
    const rect = pad.getBoundingClientRect();
    const at = (a, t) => a.min + t * (a.max - a.min);
    setValue({ x: at(axes[0], (e.clientX - rect.left) / rect.width),
      y: at(axes[1], (rect.bottom - e.clientY) / rect.height) });
    onInput?.(read());
  }
  if (!disabled) {
    bindDrag(pad, {
      start(e) {
        const old = read();
        pad.focus({ preventScroll: true });
        project(e);
        return old;
      },
      move: (_, event) => project(event),
      finish(old, cancelled) {
        if (cancelled) { setValue(old); onInput?.(old); }
        else commit();
      }
    });
    pad.addEventListener('keydown', e => {
      const direction = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,1], ArrowDown: [0,-1] }[e.key];
      if (!direction && e.key !== 'Home') return;
      e.preventDefault();
      const next = axes.map((a, i) => direction ? values[i] + direction[i] * a.step * (e.shiftKey ? 10 : 1) : a.value);
      setValue({ x: next[0], y: next[1] });
      onInput?.(read());
      commit();
    });
  }
  const grid = el('div', 'atlas-xy-grid');
  const side = text => el('span', '', text);
  pad.append(point);
  grid.append(side(y.high || y.label + ' +'), side(x.low || '−'), pad, side(x.high || '+'), side(y.low || y.label + ' −'));
  const row = el('div', 'atlas-xy-fields');
  row.append(...fields.map(f => f.field));
  root.append(grid, row, hint, announcement);
  paint();
  return { root, setValue };
}

export function createScrubField({ id, label, unit, value, min, max, step = 1, pixelsPerStep = 6,
  disabled = false, onInput, onChange }) {
  const spec = { id, label, unit, min, max, step };
  let current = quantize(value, spec);
  const { field, input } = axisField({ ...spec, value: current }, disabled, n => {
    current = n;
    onInput?.(n);
  }, () => { input.value = current; onChange?.(current); });
  field.classList.add('atlas-scrub');
  const handle = el('span', 'atlas-scrub-grip', '↔');
  handle.setAttribute('aria-hidden', 'true');
  input.before(handle);
  const setValue = n => { current = quantize(n, spec); input.value = current; };
  function start(e) {
    if (disabled) return false;
    return { x: e.clientX, initial: current, moved: false };
  }
  const drag = {
    start,
    move(data, e) {
      const delta = e.clientX - data.x;
      if (!data.moved && Math.abs(delta) < 4) return;
      data.moved = true;
      setValue(data.initial + delta / pixelsPerStep * step);
      onInput?.(current);
    },
    finish(data, cancelled) {
      if (!data.moved) return;
      if (cancelled) { setValue(data.initial); onInput?.(current); }
      else onChange?.(current);
    }
  };
  bindDrag(handle, drag);
  bindDrag(input, drag);
  return { root: field, setValue };
}

export function createFineAdjust({ label, value, min, max, step = 1, fineStep = step / 10,
  format = String, fine = false, disabled = false, onInput }) {
  const root = el('div', 'atlas-fine');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', label);
  const readout = el('output');
  const toggle = button('Fine', () => { fine = !fine; paint(); });
  toggle.disabled = disabled;
  const nudge = sign => button(sign < 0 ? '−' : '+', () => {
    setValue(value + sign * (fine ? fineStep : step));
    onInput?.(value);
  });
  const down = nudge(-1), up = nudge(1);
  function paint() {
    const increment = fine ? fineStep : step;
    toggle.setAttribute('aria-pressed', String(fine));
    down.disabled = disabled || value <= min;
    up.disabled = disabled || value >= max;
    down.setAttribute('aria-label', 'Decrease ' + label + ' by ' + increment);
    up.setAttribute('aria-label', 'Increase ' + label + ' by ' + increment);
    readout.textContent = format(value, increment);
  }
  function setValue(n) {
    value = quantize(n, { min, max, step: fineStep });
    paint();
  }
  root.append(down, readout, up, toggle);
  setValue(value);
  function setDisabled(state) {
    disabled = toggle.disabled = state;
    paint();
  }
  return { root, setValue, setDisabled };
}

// Keep the range as the single source of truth, including programmatic
// input from a linked pad or a direct manipulation gesture.
export function createPrecisionRange({ id, label, unit, value, min, max, step = 1, fineStep = .1,
  resetValue = value, disabled = false, onInput, updateTrack }) {
  let fine;
  const format = n => unit ? n + ' ' + unit : String(n);
  const root = createRangeField({id, label, value, min, max, step:fineStep, disabled,
    numberInput:{unit}, format, onInput:n=>onInput?.(resetting?resetValue:n), updateTrack:range=>{
      updateTrack?.(range);
      fine?.setValue(range.valueAsNumber);
    }});
  root.classList.add('atlas-precision');
  const range = root.querySelector('input[type=range]');
  const number = root.querySelector('input[type=number]');
  number.required = true;
  function apply(next) {
    range.value = next;
    range.dispatchEvent(new Event('input', {bubbles:true}));
    range.dispatchEvent(new Event('change', {bubbles:true}));
  }
  fine = createFineAdjust({label, min, max, value:range.valueAsNumber, step, fineStep,
    fine:true, disabled, format:(_,increment)=>format(increment), onInput:apply});
  fine.root.id = id + '-steps';
  fine.root.hidden = true;
  // Keep the native reference measurement even when the displayed control
  // only accepts tenths. A reset must recover the same fitted specimen.
  let resetting=false;
  const reset = button('Reset', ()=>{
    resetting=true;
    try { apply(resetValue); } finally { resetting=false; }
  });
  reset.setAttribute('aria-label','Reset ' + label + ' to ' + format(quantize(resetValue,{min,max,step:fineStep})));
  reset.title = reset.getAttribute('aria-label');
  reset.disabled = disabled;
  fine.root.append(reset);
  const toggle = button('±', ()=>{
    range.hidden = !range.hidden;
    fine.root.hidden = !range.hidden;
    toggle.setAttribute('aria-pressed',String(range.hidden));
  });
  toggle.className = 'atlas-precision-toggle';
  toggle.title = 'Precision controls for ' + label;
  toggle.setAttribute('aria-label',toggle.title);
  toggle.setAttribute('aria-controls',fine.root.id);
  toggle.setAttribute('aria-pressed','false');
  toggle.disabled = disabled;
  range.before(toggle);
  root.append(fine.root);
  function setDisabled(state) {
    toggle.disabled = range.disabled = number.disabled = reset.disabled = state;
    fine.setDisabled(state);
  }
  return {root, setDisabled};
}
