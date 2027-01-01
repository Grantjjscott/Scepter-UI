import { createInputField } from './inputs.mjs';

const DAY = 86_400_000;
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' });
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function dateAt(year, month, day) {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

export function localToday() {
  const now = new Date();
  return isoDate(dateAt(now.getFullYear(), now.getMonth(), now.getDate()));
}

function parseDate(value) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  const typed = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  const parts = iso ? iso.slice(1) : typed && [typed[3], typed[1], typed[2]];
  if (!parts) return null;
  const [year, month, day] = parts.map(Number);
  const date = dateAt(year, month - 1, day);
  return year > 0 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

function displayDate(date) {
  const [year, month, day] = isoDate(date).split('-');
  return `${month}/${day}/${year}`;
}

function shiftMonth(date, delta) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + delta;
  return dateAt(year, month, Math.min(date.getUTCDate(), dateAt(year, month + 1, 0).getUTCDate()));
}

function button(text, label) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = text;
  if (label) control.setAttribute('aria-label', label);
  return control;
}

export function createDateField({ id, label, value = '', min = '0001-01-01', max = '9999-12-31', disabled, initiallyOpen = false, onChange }) {
  const today = parseDate(localToday());
  const earliest = parseDate(min);
  const latest = parseDate(max);
  if (!earliest || !latest || earliest > latest) throw new RangeError('The date field needs a valid date range.');
  let selected = null;
  let active = today;

  const field = createInputField({ id, label, value, disabled, hint: 'Use MM/DD/YYYY or choose a date from the calendar.' });
  field.classList.add('atlas-date');
  const input = field.querySelector('input');
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.placeholder = 'MM/DD/YYYY';
  const feedback = field.querySelector('.atlas-field-feedback');
  const defaultHint = feedback.textContent;
  feedback.setAttribute('aria-live', 'polite');

  const trigger = button('', `Open ${label.toLowerCase()} calendar`);
  trigger.className = 'atlas-date-trigger';
  trigger.disabled = Boolean(disabled);
  trigger.setAttribute('aria-controls', `${id}-calendar`);
  trigger.setAttribute('aria-expanded', 'false');
  input.after(trigger);

  const calendar = document.createElement('section');
  calendar.className = 'atlas-date-calendar';
  calendar.id = `${id}-calendar`;
  calendar.hidden = true;
  calendar.setAttribute('aria-label', `${label} calendar`);
  const toolbar = document.createElement('div');
  toolbar.className = 'atlas-date-toolbar';
  const previous = button('‹', 'Previous month');
  const next = button('›', 'Next month');
  const heading = document.createElement('span');
  heading.id = `${id}-month`;
  heading.setAttribute('aria-live', 'polite');
  toolbar.append(previous, heading, next);

  const grid = document.createElement('table');
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-labelledby', heading.id);
  const weekdayRow = grid.createTHead().insertRow();
  for (const day of weekdays) {
    const column = document.createElement('th');
    column.scope = 'col';
    const abbreviation = document.createElement('abbr');
    abbreviation.title = day;
    abbreviation.textContent = day.slice(0, 2);
    column.append(abbreviation);
    weekdayRow.append(column);
  }
  const days = grid.createTBody();
  const actions = document.createElement('div');
  actions.className = 'atlas-date-actions';
  const clear = button('Clear');
  const todayButton = button('Today');
  actions.append(clear, todayButton);
  calendar.append(toolbar, grid, actions);
  field.append(calendar);

  const inBounds = date => date >= earliest && date <= latest;
  const bound = date => date < earliest ? earliest : date > latest ? latest : date;
  todayButton.disabled = !inBounds(today);

  function setError(message) {
    input.setCustomValidity(message);
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    feedback.textContent = message || defaultHint;
  }

  function select(date, notify = true) {
    const previousValue = selected ? isoDate(selected) : '';
    const clearedError = !date && input.validity.customError;
    selected = date;
    input.value = date ? displayDate(date) : '';
    setError('');
    trigger.setAttribute('aria-label', date ? `${label} calendar, ${dayFormat.format(date)} selected` : `Open ${label.toLowerCase()} calendar`);
    if (date) active = date;
    const nextValue = date ? isoDate(date) : '';
    if (notify && (nextValue !== previousValue || clearedError)) onChange?.(nextValue);
  }

  function commitTypedDate(notify = true) {
    if (!input.value.trim()) {
      select(null, notify);
      return true;
    }
    const date = parseDate(input.value);
    if (!date) setError('Enter a valid date in MM/DD/YYYY format.');
    else if (date < earliest) setError(`Choose ${displayDate(earliest)} or later.`);
    else if (date > latest) setError(`Choose ${displayDate(latest)} or earlier.`);
    else {
      select(date, notify);
      return true;
    }
    return false;
  }

  function renderCalendar(focusDay = false) {
    const year = active.getUTCFullYear();
    const month = active.getUTCMonth();
    const first = dateAt(year, month, 1);
    const daysInMonth = dateAt(year, month + 1, 0).getUTCDate();
    const start = first.getUTCDay();
    const lastSlot = Math.ceil((start + daysInMonth) / 7) * 7;
    heading.textContent = monthFormat.format(active);
    previous.disabled = dateAt(year, month, 0) < earliest;
    next.disabled = dateAt(year, month + 1, 1) > latest;
    clear.disabled = input.value === '';
    days.replaceChildren();
    let focused;
    for (let slot = 0; slot < lastSlot; slot++) {
      if (slot % 7 === 0) days.insertRow();
      const cell = days.rows[days.rows.length - 1].insertCell();
      const day = slot - start + 1;
      if (day < 1 || day > daysInMonth) continue;
      const date = dateAt(year, month, day);
      const dayButton = button(String(day), dayFormat.format(date));
      const isActive = +date === +active;
      dayButton.dataset.date = isoDate(date);
      dayButton.tabIndex = isActive ? 0 : -1;
      dayButton.disabled = !inBounds(date);
      cell.setAttribute('aria-selected', String(selected !== null && +date === +selected));
      if (+date === +today) dayButton.setAttribute('aria-current', 'date');
      cell.append(dayButton);
      if (isActive) focused = dayButton;
    }
    if (focusDay) focused?.focus({ preventScroll: true });
  }

  function open(focusDay = false) {
    active = bound(parseDate(input.value) || selected || today);
    calendar.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    renderCalendar(focusDay);
  }

  function close(returnFocus = false) {
    calendar.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  }

  function choose(date) {
    select(date);
    close(true);
  }

  function navigateMonth(delta, control) {
    active = bound(shiftMonth(active, delta));
    renderCalendar();
    if (control.disabled) grid.querySelector('button[tabindex="0"]')?.focus();
  }

  trigger.addEventListener('click', () => calendar.hidden ? open(true) : close());
  previous.addEventListener('click', () => navigateMonth(-1, previous));
  next.addEventListener('click', () => navigateMonth(1, next));
  todayButton.addEventListener('click', () => choose(today));
  clear.addEventListener('click', () => choose(null));
  input.addEventListener('input', () => { clear.disabled = input.value === ''; });
  input.addEventListener('change', () => commitTypedDate());
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    if (!commitTypedDate()) event.preventDefault();
    else if (!calendar.hidden) renderCalendar();
  });

  grid.addEventListener('click', event => {
    const control = event.target.closest('[data-date]');
    if (control && !control.disabled) choose(parseDate(control.dataset.date));
  });
  grid.addEventListener('keydown', event => {
    if (!event.target.matches('[data-date]')) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(active);
      return;
    }
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -active.getUTCDay(), End: 6 - active.getUTCDay() };
    if (Object.hasOwn(offsets, event.key)) active = bound(new Date(+active + offsets[event.key] * DAY));
    else if (event.key === 'PageUp' || event.key === 'PageDown') {
      const direction = event.key === 'PageUp' ? -1 : 1;
      active = bound(shiftMonth(active, direction * (event.shiftKey ? 12 : 1)));
    } else return;
    event.preventDefault();
    renderCalendar(true);
  });
  field.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || calendar.hidden) return;
    event.preventDefault();
    close(true);
  });
  field.addEventListener('focusout', () => {
    queueMicrotask(() => {
      if (!field.contains(document.activeElement)) close();
    });
  });

  commitTypedDate(false);
  if (initiallyOpen && !disabled) open();
  return field;
}
