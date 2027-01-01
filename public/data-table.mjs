import { createInputField } from './inputs.mjs';
import { createTable, formatTableCell, renderTableRows } from './table.mjs';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function createDataTable({
  id, caption, columns, rows, emptyMessage = 'No entries yet.', searchLabel,
  pageSize = rows.length || 1, initialSort, density = 'comfortable'
}) {
  if (!Number.isInteger(pageSize) || pageSize < 1) throw new RangeError('The table page size must be a positive integer.');
  const container = document.createElement('div');
  container.className = 'atlas-data-table';
  let query = '';
  let sort = initialSort;
  let page = 0;

  if (searchLabel) {
    const toolbar = document.createElement('div');
    toolbar.className = 'atlas-table-toolbar';
    toolbar.append(createInputField({
      id: `${id}-search`, label: searchLabel, type: 'search', placeholder: 'Filter by any column',
      onInput: value => {
        query = value.trim().toLowerCase();
        page = 0;
        render();
      }
    }));
    container.append(toolbar);
  }

  const wrapper = createTable({ caption, columns, emptyMessage, density });
  const table = wrapper.querySelector('table');
  const headings = table.tHead.rows[0].cells;
  const sortHeaders = new Map();
  columns.forEach(({ key, label, sortable }, index) => {
    if (!sortable) return;
    const heading = headings[index];
    const button = document.createElement('button');
    button.className = 'atlas-table-sort';
    button.type = 'button';
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    button.append(label, mark);
    button.addEventListener('click', () => {
      sort = { key, direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending' };
      page = 0;
      render();
    });
    heading.replaceChildren(button);
    sortHeaders.set(key, { heading, mark });
  });

  const body = table.tBodies[0];
  const footer = document.createElement('div');
  footer.className = 'atlas-table-footer';
  const range = document.createElement('span');
  range.setAttribute('role', 'status');
  const controls = document.createElement('div');
  controls.className = 'atlas-table-pagination';
  function pageButton(label, change) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      page += change;
      render();
      if (button.disabled) (change < 0 ? next : previous).focus();
    });
    return button;
  }
  const previous = pageButton('Previous', -1);
  const next = pageButton('Next', 1);
  controls.setAttribute('aria-label', `${caption} pages`);
  controls.setAttribute('role', 'group');
  controls.append(previous, next);
  footer.append(range, controls);

  function filteredRows() {
    const result = rows.filter(row => !query || columns.some(column => formatTableCell(column, row).toLowerCase().includes(query)));
    const column = columns.find(column => column.key === sort?.key);
    if (!column) return result;
    const order = sort.direction === 'descending' ? -1 : 1;
    return result.sort((left, right) => {
      const a = left[column.key];
      const b = right[column.key];
      if (a == null) return b == null ? 0 : 1;
      if (b == null) return -1;
      return order * (column.numeric ? a - b : collator.compare(a, b));
    });
  }

  function render() {
    for (const [key, { heading, mark }] of sortHeaders) {
      if (sort?.key === key) heading.setAttribute('aria-sort', sort.direction);
      else heading.removeAttribute('aria-sort');
      mark.textContent = sort?.key !== key ? '↕' : sort.direction === 'ascending' ? '↑' : '↓';
    }

    const results = filteredRows();
    const start = page * pageSize;
    const end = Math.min(start + pageSize, results.length);
    renderTableRows(body, columns, results.slice(start, end), query && rows.length ? 'No entries match your search.' : emptyMessage);

    range.textContent = results.length ? `${start + 1}–${end} of ${results.length}` : '0 results';
    previous.disabled = page === 0;
    next.disabled = end >= results.length;
    controls.hidden = results.length <= pageSize;
    footer.hidden = !searchLabel && rows.length <= pageSize;
  }

  container.append(wrapper, footer);
  render();
  return container;
}
