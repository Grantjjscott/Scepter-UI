import { el, button } from './dom.mjs';
import { createChoiceGroup } from './inputs.mjs';

// Swatches use the brand guide. A lighter tone on charcoal and two deeper
// light-mode tones keep small labels readable on tinted selections.
const accents = [
  { value: 'default', label: 'Default', swatch: 'linear-gradient(135deg, #5d2629 50%, #88652d 50%)' },
  { value: 'gold', label: 'Gold', swatch: '#88652d', light: '#755323', dark: '#dfb879' },
  { value: 'oxblood', label: 'Oxblood', swatch: '#5d2629', dark: '#e9b4ad' },
  { value: 'pine', label: 'Pine Green', swatch: '#335a4e', dark: '#89cfb6' },
  { value: 'navy', label: 'Navy', swatch: '#00196c', dark: '#a0b5ff' },
  { value: 'violet', label: 'Violet', swatch: '#5530b4', dark: '#bea6ff' },
  { value: 'cerulean', label: 'Cerulean', swatch: '#5a95bf', light: '#265f86', dark: '#86c6f2' },
  { value: 'mono', label: 'Mono', swatch: 'linear-gradient(135deg, #000 50%, #fff 50%)', light: '#000', dark: '#fff' },
  { value: 'charcoal', label: 'Charcoal', swatch: '#121820', lightOnly: true }
];

export function createAccentPicker({ id, target, storageKey }) {
  const root = el('div', 'atlas-accent-picker');
  const trigger = button('');
  trigger.className = 'atlas-accent-trigger';
  trigger.append(el('span', 'atlas-accent-dot'), el('span', 'atlas-accent-caption', 'Accent'));
  const panel = el('div', 'atlas-accent-panel');
  panel.id = id;
  panel.popover = 'auto';
  trigger.setAttribute('popovertarget', id);

  function apply(option) {
    trigger.setAttribute('aria-label', 'Accent color, ' + option.label);
    trigger.title = 'Accent color · ' + option.label;
    if (option.value === 'default') {
      delete target.dataset.accent;
      target.style.removeProperty('--atlas-light-accent');
      target.style.removeProperty('--atlas-dark-accent');
    } else {
      target.style.setProperty('--atlas-light-accent', option.light ?? option.swatch);
      target.style.setProperty('--atlas-dark-accent', option.dark ?? option.swatch);
      target.dataset.accent = option.value;
    }
  }

  let accent = accents[0], charcoal = false;
  try {
    const value = storageKey && localStorage.getItem(storageKey);
    const saved = accents.some(option => option.value === value) ? { accent: value } : JSON.parse(value);
    accent = accents.find(option => !option.lightOnly && option.value === saved?.accent) ?? accents[0];
    charcoal = saved?.charcoal === true;
  } catch { /* The picker also works without persistent browser storage. */ }
  const lightMode = () => document.documentElement.dataset.theme !== 'dark';
  const choices = createChoiceGroup({
    id: id + '-options', label: 'Accent color', options: accents,
    onChange(value) {
      const option = accents.find(item => item.value === value);
      if (lightMode()) charcoal = !!option.lightOnly;
      if (!option.lightOnly) accent = option;
      refresh();
      if (!storageKey) return;
      try {
        if (accent.value === 'default' && !charcoal) localStorage.removeItem(storageKey);
        else localStorage.setItem(storageKey, JSON.stringify({ accent: accent.value, charcoal }));
      } catch { /* Keep the current selection for this page. */ }
    }
  });
  const labels = choices.querySelectorAll('label');
  labels.forEach((label, index) => {
    label.style.setProperty('--swatch', accents[index].swatch);
    if (accents[index].lightOnly) {
      label.classList.add('atlas-accent-light');
      const note = el('small', '', 'White canvas');
      note.setAttribute('aria-hidden', 'true');
      label.querySelector('span').append(note);
    }
  });
  function refresh() {
    const light = lightMode();
    const current = light && charcoal ? accents.find(item => item.lightOnly) : accent;
    labels.forEach((label, index) => {
      const input = label.querySelector('input');
      input.disabled = label.hidden = !!accents[index].lightOnly && !light;
      input.checked = accents[index] === current;
    });
    apply(current);
  }
  refresh();
  const observer = new MutationObserver(refresh);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  panel.append(choices);
  root.append(trigger, panel);
  panel.addEventListener('beforetoggle', event => {
    if (event.newState !== 'open') return;
    const rect = trigger.getBoundingClientRect();
    const above = rect.bottom + 280 > window.innerHeight && rect.top > window.innerHeight / 2;
    panel.style.setProperty('--anchor', (rect.left + rect.width / 2) + 'px');
    panel.style.top = above ? 'auto' : rect.bottom + 4 + 'px';
    panel.style.bottom = above ? window.innerHeight - rect.top + 4 + 'px' : 'auto';
    panel.style.maxHeight = Math.max(0, (above ? rect.top : window.innerHeight - rect.bottom) - 12) + 'px';
  });
  panel.addEventListener('toggle', () => {
    if (panel.matches(':popover-open')) choices.querySelector('input:checked').focus({ preventScroll: true });
  });
  return { root, dispose: () => observer.disconnect() };
}
