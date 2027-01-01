function element(tag, attributes = {}) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === undefined || value === false) continue;
    node.setAttribute(key, value === true ? '' : String(value));
  }
  return node;
}

function fieldFeedback(group, control, id, hint, error) {
  const message = error || hint;
  if (message) {
    const feedback = element('p', { id: `${id}-feedback`, class: 'atlas-field-feedback' });
    feedback.textContent = message;
    group.append(feedback);
    control.setAttribute('aria-describedby', feedback.id);
  }
  if (error) control.setAttribute('aria-invalid', 'true');
}

function fieldFrame(id, label, control, { unit, hint, error } = {}) {
  const group = element('div', { class: 'atlas-field' });
  const caption = element('label', { for: id, class: 'atlas-field-label' });
  caption.textContent = label;
  group.append(caption);

  const controlRow = element('div', { class: 'atlas-field-control' });
  controlRow.append(control);
  if (unit) {
    const suffix = element('span', { class: 'atlas-field-unit', id: `${id}-unit` });
    suffix.textContent = unit;
    control.setAttribute('aria-labelledby', `${id}-label ${suffix.id}`);
    caption.id = `${id}-label`;
    controlRow.append(suffix);
  }
  group.append(controlRow);
  fieldFeedback(group, control, id, hint, error);
  return group;
}

export function createInputField({ id, label, type = 'text', multiline = false, value = '', disabled, unit, hint, error, min, max, step, placeholder,
  rows = 4, required, maxlength, inputmode, autocomplete, onInput }) {
  const input = multiline ? element('textarea', { id, name:id, rows, placeholder, disabled, required, maxlength }) :
    element('input', { id, name: id, type, min, max, step, placeholder, disabled, required, maxlength, inputmode, autocomplete });
  input.value = value;
  if (onInput) input.addEventListener('input', () => onInput(input.value));
  return fieldFrame(id, label, input, { unit, hint, error });
}

export function createNumberField({ stepper = false, ...configuration }) {
  const field = createInputField({ ...configuration, type: 'number' });
  if (!stepper || configuration.step === 'any') return field;

  const input = field.querySelector('input');
  const row = input.parentElement;
  const entry = element('div', { class: 'atlas-number-entry' });
  const decrease = element('button', { type: 'button', 'aria-label': `Decrease ${configuration.label.toLowerCase()}` });
  const increase = element('button', { type: 'button', 'aria-label': `Increase ${configuration.label.toLowerCase()}` });
  decrease.textContent = '−';
  increase.textContent = '+';
  entry.append(...row.children);
  row.classList.add('atlas-number-stepper');
  row.append(decrease, entry, increase);

  function updateButtons() {
    const value = input.valueAsNumber;
    decrease.disabled = input.disabled || Boolean(input.min && value <= Number(input.min));
    increase.disabled = input.disabled || Boolean(input.max && value >= Number(input.max));
  }

  function stepBy(control, direction) {
    const before = input.value;
    const wasFocused = document.activeElement === control;
    if (direction < 0) input.stepDown();
    else input.stepUp();
    if (input.value !== before) {
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (control.disabled && wasFocused) input.focus();
  }

  decrease.addEventListener('click', () => stepBy(decrease, -1));
  increase.addEventListener('click', () => stepBy(increase, 1));
  input.addEventListener('input', updateButtons);
  updateButtons();
  return field;
}

export function createSelectField({ id, label, options = [], value, disabled, required, onChange }) {
  const select = element('select', { id, name: id, disabled, required });
  for (const option of options) select.add(new Option(option.label, option.value));
  if (value !== undefined) select.value = value;
  if (onChange) select.addEventListener('change', () => onChange(select.value));
  return fieldFrame(id, label, select);
}

export function createSearchableSelect({
  id, label, options = [], loadOptions, pageSize = 25, value, selectedOption, disabled,
  initiallyOpen = false, onChange
}) {
  const input = element('input', {
    id, type: 'text', role: 'combobox', autocomplete: 'off', placeholder: loadOptions ? 'Search options' : 'Select an option', disabled,
    'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': `${id}-options`
  });
  const field = fieldFrame(id, label, input);
  field.classList.add('atlas-combobox');
  const trigger = element('button', { type: 'button', class: 'atlas-combobox-trigger', tabindex: -1, disabled, 'aria-label': `Toggle ${label.toLowerCase()} options` });
  input.after(trigger);

  const panel = element('div', { class: 'atlas-combobox-panel', hidden: true });
  const listbox = element('div', { id: `${id}-options`, role: 'listbox', 'aria-label': label });
  const status = element('p', { class: 'atlas-combobox-empty', role: 'status', hidden: true });
  panel.append(listbox, status);
  const pager = loadOptions ? createOptionPager() : null;
  if (pager) panel.append(pager.root);
  field.append(panel);

  let selected = selectedOption ?? options.find(option => option.value === value);
  let matches = [];
  let activeIndex = -1;
  let query = '';
  let pages = [];
  let pageIndex = 0;
  let request;
  let pendingSearch;
  input.value = selected?.label ?? '';

  function setActive(index, scroll = false) {
    activeIndex = index;
    const activeId = matches[index]?.domId;
    for (const option of listbox.querySelectorAll('[role="option"]')) {
      option.setAttribute('aria-selected', String(option.id === activeId));
    }
    if (activeId) {
      input.setAttribute('aria-activedescendant', activeId);
      if (scroll) listbox.querySelectorAll('[role="option"]')[index]?.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function renderOptions(results, edge) {
    const groups = new Map();
    results.forEach((option, index) => {
      const group = option.group ?? '';
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push({ option, domId: `${id}-option-${index}` });
    });
    matches = [];
    listbox.replaceChildren();
    for (const [label, choices] of groups) {
      const group = label ? element('div', { role: 'group', 'aria-label': label }) : listbox;
      if (label) {
        const heading = element('div', { class: 'atlas-combobox-group', 'aria-hidden': 'true' });
        heading.textContent = label;
        group.append(heading);
        listbox.append(group);
      }
      for (const entry of choices) {
        const { option, domId } = entry;
        const row = element('div', { id: domId, role: 'option', class: 'atlas-combobox-option', 'data-committed': String(option.value === selected?.value) });
        const title = element('span', { id: `${domId}-label`, class: 'atlas-combobox-option-label' });
        title.textContent = option.label;
        row.setAttribute('aria-labelledby', title.id);
        row.append(title);
        if (option.description) {
          const description = element('span', { id: `${domId}-description`, class: 'atlas-combobox-option-description' });
          description.textContent = option.description;
          row.setAttribute('aria-describedby', description.id);
          row.append(description);
        }
        group.append(row);
        matches.push(entry);
      }
    }
    showStatus(matches.length ? '' : 'No matching options.');
    listbox.scrollTop = 0;
    const defaultIndex = Math.max(0, matches.findIndex(({ option }) => option.value === selected?.value));
    const index = edge === 'last' ? matches.length - 1 : edge === 'first' ? 0 : defaultIndex;
    setActive(matches.length ? index : -1, edge === 'last');
  }

  function showStatus(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function cancelRequest() {
    clearTimeout(pendingSearch);
    request?.abort();
    request = undefined;
  }

  function loadPage(index, { delay = 0, edge } = {}) {
    cancelRequest();
    const { cursor, offset } = pages[index];
    const search = query;
    const controller = new AbortController();
    request = controller;
    pageIndex = index;
    matches = [];
    listbox.replaceChildren();
    setActive(-1);
    listbox.setAttribute('aria-busy', 'true');
    showStatus('Searching options…');
    pager.update({ busy: true });

    pendingSearch = setTimeout(async () => {
      const { signal } = controller;
      try {
        const result = await loadOptions({ query: search, cursor, limit: pageSize, signal });
        if (signal.aborted || !field.isConnected) return;
        if (!Array.isArray(result.options) || result.options.length > pageSize) throw new Error('Invalid option page');
        pages.length = index + 1;
        if (result.nextCursor != null) pages.push({ cursor: result.nextCursor, offset: offset + result.options.length });
        renderOptions(result.options, edge);
        pager.update({ offset, count: result.options.length, total: result.total, previous: index > 0, next: pages.length > index + 1 });
      } catch {
        if (signal.aborted || !field.isConnected) return;
        showStatus('Could not load options.');
        pager.update({ retry: true, previous: index > 0 });
      } finally {
        if (request === controller) {
          listbox.removeAttribute('aria-busy');
          request = undefined;
        }
      }
    }, delay);
  }

  function open(search = '', delay = 0) {
    if (disabled) return;
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    query = search.trim();
    if (loadOptions) {
      pages = [{ cursor: null, offset: 0 }];
      loadPage(0, { delay });
    } else {
      const filter = query.toLowerCase();
      renderOptions(options.filter(option => `${option.label} ${option.description ?? ''} ${option.group ?? ''} ${option.keywords ?? ''}`.toLowerCase().includes(filter)));
    }
  }

  function close() {
    cancelRequest();
    panel.hidden = true;
    listbox.removeAttribute('aria-busy');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    input.value = selected?.label ?? '';
  }

  function commit(option) {
    if (!option) return;
    selected = option;
    close();
    input.focus();
    onChange?.(option.value, option);
  }

  input.addEventListener('focus', () => {
    if (panel.hidden) input.select();
  });
  input.addEventListener('click', () => {
    if (panel.hidden) {
      open();
      input.select();
    }
  });
  input.addEventListener('input', () => open(input.value, 160));
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (panel.hidden) {
        open();
        input.select();
        if (!selected && event.key === 'ArrowUp' && matches.length) setActive(matches.length - 1, true);
      } else if (matches.length) {
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const index = activeIndex + step;
        if (loadOptions && index >= matches.length && !pager.next.disabled) loadPage(pageIndex + 1, { edge: 'first' });
        else if (loadOptions && index < 0 && !pager.previous.disabled) loadPage(pageIndex - 1, { edge: 'last' });
        else setActive(Math.min(matches.length - 1, Math.max(0, index)), true);
      }
    } else if (event.key === 'Enter' && !panel.hidden) {
      event.preventDefault();
      commit(matches[activeIndex]?.option);
    } else if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  });
  trigger.addEventListener('click', () => {
    input.focus();
    if (panel.hidden) {
      open();
      input.select();
    } else close();
  });
  listbox.addEventListener('mousedown', event => {
    if (event.target.closest('[role="option"]')) event.preventDefault();
  });
  listbox.addEventListener('click', event => {
    const row = event.target.closest('[role="option"]');
    if (row) commit(matches.find(entry => entry.domId === row.id)?.option);
  });
  field.addEventListener('focusout', event => {
    if (!field.contains(event.relatedTarget)) close();
  });
  if (loadOptions) {
    pager.previous.addEventListener('click', () => {
      input.focus();
      loadPage(pageIndex - 1);
    });
    pager.next.addEventListener('click', () => {
      input.focus();
      loadPage(pageIndex + 1);
    });
    pager.retry.addEventListener('click', () => {
      input.focus();
      loadPage(pageIndex);
    });
  }

  if (initiallyOpen) open();
  return field;
}

function createOptionPager() {
  const root = element('div', { class: 'atlas-combobox-pager' });
  const summary = element('span', { role: 'status' });
  const actions = element('div', { class: 'atlas-combobox-pager-actions' });
  const previous = element('button', { type: 'button', 'aria-label': 'Previous results', disabled: true });
  const next = element('button', { type: 'button', 'aria-label': 'Next results', disabled: true });
  const retry = element('button', { type: 'button', hidden: true });
  previous.textContent = 'Previous';
  next.textContent = 'Next';
  retry.textContent = 'Retry';
  actions.append(retry, previous, next);
  root.append(summary, actions);
  const number = new Intl.NumberFormat();

  function update({ busy, offset = 0, count = 0, total, previous: canGoBack, next: canGoForward, retry: canRetry }) {
    previous.disabled = !canGoBack;
    next.disabled = !canGoForward;
    retry.hidden = !canRetry;
    root.hidden = Boolean(busy || (!count && !canGoBack && !canGoForward && !canRetry));
    summary.textContent = count ? `${number.format(offset + 1)}–${number.format(offset + count)}${Number.isFinite(total) ? ` of ${number.format(total)}` : ''}` : '';
  }

  return { root, previous, next, retry, update };
}

export function createRangeField({ id, label, value, min, max, step, disabled, numberInput, format = String, onInput, updateTrack }) {
  const group = element('div', { class: 'atlas-field atlas-range' });
  const caption = element('label', { for: id, class: 'atlas-field-label' });
  caption.textContent = label;
  const input = element('input', { id, name: id, type: 'range', min, max, step, disabled });
  input.value = value;
  const output = numberInput ? null : element('output', { for: id, 'aria-live': 'off' });
  const numericField = numberInput ? createNumberField({
    id: `${id}-value`, label: numberInput.label ?? `${label} value`, unit: numberInput.unit,
    value: input.value, min, max, step, disabled
  }) : null;
  const numericInput = numericField?.querySelector('input');

  function update(syncNumber = true) {
    const formatted = format(input.valueAsNumber);
    input.setAttribute('aria-valuetext', formatted);
    if (output) output.value = formatted;
    if (syncNumber && numericInput) numericInput.value = input.value;
    updateTrack?.(input);
  }

  function applyNumber(commit) {
    const before = input.value;
    if (Number.isFinite(numericInput.valueAsNumber) && (commit || numericInput.validity.valid)) {
      input.value = numericInput.value;
    }
    update(commit);
    if (input.value !== before) onInput?.(input.valueAsNumber);
  }

  input.addEventListener('input', () => {
    update();
    onInput?.(input.valueAsNumber);
  });
  if (numericField) {
    numericField.classList.add('atlas-range-value');
    numericInput.addEventListener('input', () => applyNumber(false));
    numericInput.addEventListener('change', () => applyNumber(true));
    numericInput.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.isComposing) applyNumber(true);
    });
  }
  group.append(caption, numericField ?? output, input);
  update();
  return group;
}

export function createToggle({ label, checked, disabled, variant = 'checkbox', onChange }) {
  const wrapper = element('label', { class: `atlas-toggle atlas-toggle--${variant}` });
  const input = element('input', { type: 'checkbox', disabled, role: variant === 'switch' ? 'switch' : undefined });
  input.checked = Boolean(checked);
  const text = element('span', { class: 'atlas-toggle-label' });
  text.textContent = label;
  input.addEventListener('change', () => onChange?.(input.checked));
  wrapper.append(input, text);
  return wrapper;
}

export function createChoiceGroup({ id, label, options, value, disabled, variant = 'list', onChange }) {
  const group = element('fieldset', { class: `atlas-choice atlas-choice--${variant}`, disabled });
  const legend = element('legend', { class: 'atlas-field-label' });
  legend.textContent = label;
  const row = element('div', { class: 'atlas-choice-options' });
  for (const option of options) {
    const item = element('label');
    const input = element('input', { type: 'radio', name: id, value: option.value });
    input.checked = option.value === value;
    input.addEventListener('change', () => onChange?.(input.value));
    const caption = element('span');
    caption.textContent = option.label;
    item.append(input, caption);
    row.append(item);
  }
  group.append(legend, row);
  return group;
}
