export function createTable({ caption, columns, rows = [], emptyMessage = 'No entries yet.', density = 'comfortable' }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'atlas-table-scroll';
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', caption);

  const table = document.createElement('table');
  table.className = 'atlas-table';
  table.classList.toggle('atlas-table--compact', density === 'compact');
  table.createCaption().textContent = caption;

  const headings = table.createTHead().insertRow();
  for (const { label, numeric, rowHeader } of columns) {
    const heading = document.createElement('th');
    heading.scope = 'col';
    heading.textContent = label;
    heading.classList.toggle('atlas-table-numeric', Boolean(numeric));
    heading.classList.toggle('atlas-table-row-label', Boolean(rowHeader));
    headings.append(heading);
  }

  renderTableRows(table.createTBody(), columns, rows, emptyMessage);
  wrapper.append(table);
  return wrapper;
}

export function formatTableCell(column, row) {
  const value = row[column.key];
  if (value == null) return '—';
  return column.format ? String(column.format(value)) : String(value);
}

export function renderTableRows(body, columns, rows, emptyMessage) {
  body.replaceChildren();
  for (const row of rows) {
    const line = body.insertRow();
    for (const column of columns) {
      const cell = document.createElement(column.rowHeader ? 'th' : 'td');
      if (column.rowHeader) cell.scope = 'row';
      cell.textContent = formatTableCell(column, row);
      cell.classList.toggle('atlas-table-numeric', Boolean(column.numeric));
      cell.classList.toggle('atlas-table-row-label', Boolean(column.rowHeader));
      line.append(cell);
    }
  }
  if (!rows.length) {
    const empty = body.insertRow().insertCell();
    empty.colSpan = columns.length;
    empty.className = 'atlas-table-empty';
    empty.textContent = emptyMessage;
  }
}
