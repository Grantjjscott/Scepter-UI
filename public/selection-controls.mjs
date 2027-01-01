import { el, button } from './dom.mjs';
import { createChoiceGroup } from './inputs.mjs';
import { bindDrag } from './drag.mjs';

export function createSideSelector({ id, label = 'Side', value = 'both', disabled, onChange }) {
  return createChoiceGroup({ id, label, value, variant: 'segments', disabled, onChange,
    options: ['Both','Left','Right'].map(text => ({ label: text, value: text.toLowerCase() })) });
}

// The owner decides which inputs to disable and how constraints should propagate.
export function createParameterLock({ label, locked = false, disabled, onChange }) {
  const root = button('', () => { setLocked(!locked); onChange?.(locked); });
  root.className = 'atlas-lock';
  root.setAttribute('aria-label', 'Lock ' + label);
  root.disabled = !!disabled;
  function setLocked(next) {
    locked = next;
    root.setAttribute('aria-pressed', String(locked));
    root.replaceChildren(el('span', 'atlas-lock-icon'), locked ? 'Locked' : 'Unlocked');
  }
  setLocked(locked);
  return { root, setLocked };
}

// A temporary view, never a persistent toggle. Provide dispose to the host
// so that switching views while a key is held also restores the draft.
export function createHoldButton({ label, disabled, onChange }) {
  const root = button(label);
  root.className = 'atlas-hold';
  root.disabled = !!disabled;
  root.setAttribute('aria-pressed', 'false');
  let active = false, releaseKeys;
  function set(next) {
    if (active === next) return;
    active = next;
    root.setAttribute('aria-pressed', String(next));
    onChange(next);
  }
  const cancel = bindDrag(root, {
    start() { if (active) return false; set(true); },
    finish() { set(false); }
  });
  function release() {
    releaseKeys?.abort();
    cancel();
    set(false);
  }
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') return release();
    if (![' ', 'Enter'].includes(e.key)) return;
    e.preventDefault();
    if (active || e.repeat) return;
    releaseKeys = new AbortController();
    const { signal } = releaseKeys;
    // WebKit can blur a keyboard-focused button as a pointer press begins.
    // A pointer hold follows capture, while a keyboard hold follows focus.
    root.addEventListener('blur', release, { signal });
    window.addEventListener('blur', release, { signal });
    document.addEventListener('visibilitychange', release, { signal });
    root.addEventListener('keyup', event => {
      if (event.key === e.key) release();
    }, { signal });
    set(true);
  });
  root.addEventListener('contextmenu', e => e.preventDefault());
  return { root, dispose: release };
}

// Media nodes are supplied by the caller. Keep native radio navigation.
export function createVisualPicker({ id, label, options, value, disabled, onChange }) {
  const group = createChoiceGroup({ id, label, options, value, disabled, onChange });
  group.classList.add('atlas-visual-picker');
  group.querySelectorAll('label').forEach((item, i) => {
    const { media, disabled } = options[i];
    const tile = item.querySelector('span');
    item.querySelector('input').disabled = !!disabled;
    if (media) tile.prepend(media);
  });
  return group;
}

// A compact image selector. Moving keyboard focus previews the choices
// without committing a potentially expensive edit until Enter or Space.
export function createThumbnailDropdown({id,label,options,value,onChange,columns=4}) {
  const root=el('div','atlas-thumbnail-dropdown');
  const trigger=button('');
  const panel=el('div','atlas-thumbnail-list');
  panel.id=id;
  panel.popover='auto';
  panel.role='listbox';
  panel.setAttribute('aria-label',label);
  panel.style.setProperty('--columns',columns);
  trigger.setAttribute('popovertarget',id);
  trigger.setAttribute('aria-haspopup','listbox');
  trigger.setAttribute('aria-controls',id);
  trigger.setAttribute('aria-expanded','false');
  root.append(trigger,panel);
  const items=options.map(({value,media})=>{
    const item=button('',()=>{
      const changed=value!==selected;
      select(value);
      panel.hidePopover();
      trigger.focus({preventScroll:true});
      if(changed) onChange(value);
    });
    item.role='option';
    item.setAttribute('aria-label',media.alt);
    item.tabIndex=-1;
    item.append(media);
    panel.append(item);
    return item;
  });
  let selected;
  function select(next) {
    selected=next;
    items.forEach((item,i)=>{
      const active=options[i].value===next;
      item.setAttribute('aria-selected',String(active));
      if(active) trigger.replaceChildren(options[i].media.cloneNode(),el('span','',label));
    });
  }
  select(value);
  function place() {
    const rect=trigger.getBoundingClientRect(),gap=8;
    const width=Math.min(innerWidth-2*gap,Math.max(300,root.parentElement.clientWidth));
    const above=rect.top>innerHeight-rect.bottom;
    panel.style.width=width+'px';
    panel.style.left=Math.max(gap,Math.min(rect.left,innerWidth-width-gap))+'px';
    panel.style.top=above?'auto':rect.bottom+gap+'px';
    panel.style.bottom=above?innerHeight-rect.top+gap+'px':'auto';
    panel.style.maxHeight=Math.max(0,Math.min(innerHeight*.52,(above?rect.top:innerHeight-rect.bottom)-2*gap))+'px';
  }
  function focusItem(item) {
    item.focus({preventScroll:true});
    if(item.offsetTop<panel.scrollTop || item.offsetTop+item.offsetHeight>panel.scrollTop+panel.clientHeight)
      panel.scrollTop=item.offsetTop-(panel.clientHeight-item.offsetHeight)/2;
  }
  panel.addEventListener('beforetoggle',event=>{
    const open=event.newState==='open';
    trigger.setAttribute('aria-expanded',String(open));
    if(open) place();
  });
  panel.addEventListener('toggle',()=>{
    if(panel.matches(':popover-open')) {
      focusItem(panel.querySelector('[aria-selected=true]'));
      window.addEventListener('resize',place);
    } else window.removeEventListener('resize',place);
  });
  trigger.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp') {
      e.preventDefault();
      panel.showPopover();
    }
  });
  panel.addEventListener('keydown',e=>{
    const i=items.indexOf(document.activeElement);
    const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-columns,ArrowDown:i+columns,
      Home:0,End:items.length-1};
    if(Object.hasOwn(next,e.key)) {
      e.preventDefault();
      focusItem(items[Math.max(0,Math.min(items.length-1,next[e.key]))]);
    } else if(e.key==='Escape') {
      e.preventDefault();
      e.stopPropagation();
      panel.hidePopover();
      trigger.focus({preventScroll:true});
    } else if(e.key==='Tab') panel.hidePopover();
  });
  return root;
}

// Coordinates are fractions of the host surface. Overlays work equally
// well with a static image or camera-projected landmarks over a canvas.
export function createRegionSelector({ label, options, value, disabled, onChange }) {
  const root = el('div', 'atlas-regions');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', label);
  const targets = new Map();
  function select(next) {
    for (const [key, node] of targets) node.setAttribute('aria-pressed', String(key === next));
  }
  function position(key, point) {
    const node = targets.get(key);
    node.hidden = !point;
    if (!point) return;
    node.dataset.side = point.x < .5 ? 'left' : 'right';
    node.style.left = point.x * 100 + '%';
    node.style.top = point.y * 100 + '%';
  }
  for (const option of options) {
    const target = button('', () => {
      select(option.value);
      onChange?.(option.value);
    });
    target.disabled = !!(disabled || option.disabled);
    target.setAttribute('aria-label', option.label);
    target.append(el('span', '', option.label));
    root.append(target);
    targets.set(option.value, target);
    position(option.value, option.point);
  }
  select(value);
  return { root, select, position };
}
