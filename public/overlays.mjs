import { el, button } from './dom.mjs';
import { bindDrag } from './drag.mjs';

export function createContextToolbar({ label, content, anchor = { x: .5, y: .5 }, onDismiss }) {
  const root = el('div', 'atlas-context');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', label);
  const heading = el('div', 'atlas-context-heading');
  heading.append(el('strong', '', label));
  if (onDismiss) {
    const close = button('×', onDismiss);
    close.setAttribute('aria-label', 'Close ' + label);
    heading.append(close);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') onDismiss(); });
  }
  root.append(heading, content);
  function position({ x, y }) {
    root.style.setProperty('--anchor-x', x * 100 + '%');
    root.style.setProperty('--anchor-y', y * 100 + '%');
    root.dataset.above = String(y >= .5);
  }
  position(anchor);
  return { root, position };
}

export function createBottomSheet({ id, label, summary, content, value = 'collapsed', onChange, swipeTargets=[] }) {
  const root = el('section', 'atlas-sheet');
  root.setAttribute('aria-label', label);
  const stops = ['collapsed', 'partial', 'expanded'];
  const handle = button(label, e => {
    if (!e.detail || !swiped) step(value === 'expanded' ? -1 : 1);
  });
  handle.className = 'atlas-sheet-handle';
  const header = el('div', 'atlas-sheet-header');
  const down = button('⌄', () => step(-1)), up = button('⌃', () => step(1));
  down.setAttribute('aria-label', 'Collapse ' + label);
  up.setAttribute('aria-label', 'Expand ' + label);
  header.append(handle, down, up);
  const body = el('div', 'atlas-sheet-content');
  body.id = id;
  body.append(summary, content);
  handle.setAttribute('aria-controls', id);
  root.append(header, body);
  function setValue(next) {
    if (!stops.includes(next)) throw new RangeError('Unknown sheet position');
    value = next;
    root.dataset.position = value;
    handle.setAttribute('aria-expanded', String(value !== 'collapsed'));
    handle.setAttribute('aria-label', label + ', ' + value);
    down.disabled = body.hidden = value === 'collapsed';
    up.disabled = value === 'expanded';
    content.hidden = value !== 'expanded';
  }
  function step(n) {
    const next = stops[Math.max(0, Math.min(2, stops.indexOf(value) + n))];
    if (next === value) return;
    setValue(next);
    onChange?.(next);
  }
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && value !== 'collapsed' && !e.defaultPrevented && header.getClientRects().length) {
      e.preventDefault();
      step(-2);
      handle.focus();
    }
  });
  let swiped = false;
  const swipe = {
    start(e) {
      swiped = false;
      return header.getClientRects().length ? e.clientY : false;
    },
    finish(y, cancelled, e) {
      swiped = cancelled || Math.abs(y - e.clientY) > 22;
      if (swiped && !cancelled) step(y > e.clientY ? 1 : -1);
    }
  };
  bindDrag(handle,swipe);
  for(const target of swipeTargets){
    bindDrag(target,swipe);
    target.addEventListener('click',event=>{
      if(event.detail&&swiped)event.stopImmediatePropagation();
    },true);
  }
  setValue(value);
  return { root, setValue };
}

export function createMeasurementOverlay({ label, items }) {
  const root = el('div', 'atlas-measures');
  root.setAttribute('role', 'list');
  root.setAttribute('aria-label', label);
  const rows = new Map();
  function update({ id, start, end, y, side = 'right', text, hidden = false }) {
    let row = rows.get(id);
    if (!row) {
      row = el('div', 'atlas-measure');
      row.setAttribute('role', 'listitem');
      row.append(el('span'));
      rows.set(id, row);
      root.append(row);
    }
    row.hidden = hidden;
    if (hidden) return;
    row.dataset.side = side;
    row.style.left = start * 100 + '%';
    row.style.width = (end - start) * 100 + '%';
    row.style.top = y * 100 + '%';
    row.firstElementChild.textContent = text;
  }
  items.forEach(update);
  return { root, update };
}
