import { createTable } from './table.mjs';

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

function axisFor(type, labels, series) {
  const values = series.flatMap(item => item.values.filter(Number.isFinite));
  const totals = sign => labels.map((_, index) => series.reduce((total, item) => {
    const value = item.values[index];
    return Number.isFinite(value) && value * sign > 0 ? total + value : total;
  }, 0));
  const maximum = type === 'stacked' ? Math.max(...totals(1)) : type === 'line' ? Math.max(...values) : Math.max(0, ...values);
  const minimum = type === 'stacked' ? Math.min(...totals(-1)) : type === 'line' ? Math.min(...values) : Math.min(0, ...values);
  const padding = maximum === minimum && type === 'line' ? Math.max(.5, Math.abs(maximum) * .015) : 0;
  const target = (maximum - minimum + padding * 2 || 1) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 2.5, 5, 10].find(value => value * magnitude >= target) * magnitude;
  const low = Math.floor((minimum - padding) / step) * step;
  const high = Math.max(low + step * 2, Math.ceil((maximum + padding) / step) * step);
  const ticks = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, index) => low + step * index);
  return { low, high, ticks };
}

function drawLine(context, item, marks, y, color, selected, fill) {
  context.beginPath();
  let previous = false;
  item.values.forEach((value, index) => {
    if (!Number.isFinite(value)) { previous = false; return; }
    if (previous) context.lineTo(marks[index], y(value));
    else context.moveTo(marks[index], y(value));
    previous = true;
  });
  context.strokeStyle = color;
  context.lineWidth = 2.2;
  context.lineJoin = 'round';
  context.stroke();

  if (fill && item.values.every(Number.isFinite)) {
    context.lineTo(marks.at(-1), y(fill.low));
    context.lineTo(marks[0], y(fill.low));
    context.closePath();
    const gradient = context.createLinearGradient(0, y(fill.high), 0, y(fill.low));
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    context.fillStyle = gradient;
    context.globalAlpha = .23;
    context.fill();
    context.globalAlpha = 1;
  }

  context.fillStyle = color;
  item.values.forEach((value, index) => {
    if (!Number.isFinite(value)) return;
    context.beginPath();
    context.arc(marks[index], y(value), index === selected ? 4.6 : 2.4, 0, 2 * Math.PI);
    context.fill();
  });
}

function drawBars(context, { stacked, series, marks, y, slot, palette, selected }) {
  const groupWidth = Math.min(stacked ? 54 : 108, slot * .67);
  const barWidth = stacked ? groupWidth : groupWidth / series.length;
  marks.forEach((mark, index) => {
    let aboveZero = 0;
    let belowZero = 0;
    series.forEach((item, itemIndex) => {
      const value = item.values[index];
      if (!Number.isFinite(value)) return;
      const base = !stacked ? 0 : value >= 0 ? aboveZero : belowZero;
      const left = mark - groupWidth / 2 + (stacked ? 0 : barWidth * itemIndex);
      const start = y(base);
      const end = y(base + value);
      context.fillStyle = palette[itemIndex % palette.length];
      context.globalAlpha = selected === index ? 1 : .75;
      context.fillRect(left + 1, Math.min(start, end), Math.max(1, barWidth - 2), Math.abs(start - end));
      if (stacked && value >= 0) aboveZero += value;
      if (stacked && value < 0) belowZero += value;
    });
  });
  context.globalAlpha = 1;
}

function graphElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createGraph({ id, title, description, type = 'line', labels, series, unit, shortLabels = labels, labelHeading = 'Period', showData = true, embedded = false }) {
  const figure = graphElement('figure', 'atlas-graph');
  figure.classList.toggle('atlas-graph--embedded', embedded);
  const header = graphElement('header', 'atlas-graph-header');
  const heading = graphElement('h3', '', title);
  heading.id = `${id}-title`;
  figure.setAttribute('aria-labelledby', heading.id);
  header.append(heading);
  if (description) header.append(graphElement('p', '', description));
  figure.append(header);

  if (!labels.length || !series.some(item => item.values.some(Number.isFinite))) {
    figure.append(graphElement('p', 'atlas-graph-empty', 'No measurements yet.'));
    return figure;
  }

  const format = value => Number.isFinite(value) ? `${number.format(value)}${unit ? ` ${unit}` : ''}` : '—';
  const legend = graphElement('ul', 'atlas-graph-legend');
  legend.setAttribute('aria-label', 'Data series');
  series.forEach((item, index) => {
    const label = graphElement('li');
    label.append(graphElement('span', `atlas-graph-dot atlas-graph-color-${index % 3}`), item.label);
    legend.append(label);
  });
  figure.append(legend);

  const plot = graphElement('div', 'atlas-graph-plot');
  plot.tabIndex = 0;
  plot.setAttribute('role', 'group');
  plot.setAttribute('aria-label', `${title} plot. Use Left and Right to inspect values.`);
  const canvas = graphElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  plot.append(canvas);
  figure.append(plot);

  const caption = graphElement('figcaption', 'atlas-graph-readout');
  caption.id = `${id}-value`;
  caption.setAttribute('role', 'status');
  caption.setAttribute('aria-atomic', 'true');
  plot.setAttribute('aria-describedby', caption.id);
  figure.append(caption);

  if (showData) {
    const data = graphElement('details', 'atlas-graph-data');
    data.append(graphElement('summary', '', 'View graph data'));
    const columns = [{ key: 'label', label: labelHeading, rowHeader: true }];
    series.forEach((item, index) => columns.push({ key: `value${index}`, label: item.label, numeric: true, format }));
    const rows = labels.map((label, index) => Object.assign({ label }, Object.fromEntries(series.map((item, dataIndex) => [`value${dataIndex}`, item.values[index]]))));
    data.append(createTable({ caption: title, columns, rows }));
    figure.append(data);
  }

  const axis = axisFor(type, labels, series);
  let selected = labels.length - 1;
  let positions = [];

  function paint() {
    const width = plot.clientWidth;
    const height = plot.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const bitmapWidth = Math.round(width * ratio);
    const bitmapHeight = Math.round(height * ratio);
    if (canvas.width !== bitmapWidth) canvas.width = bitmapWidth;
    if (canvas.height !== bitmapHeight) canvas.height = bitmapHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    const styles = getComputedStyle(figure);
    const color = name => styles.getPropertyValue(name).trim();
    const palette = [0, 1, 2].map(index => color(`--atlas-graph-series-${index}`));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.font = `11px ${styles.fontFamily}`;
    const left = Math.ceil(Math.max(...axis.ticks.map(tick => context.measureText(format(tick)).width))) + 13;
    const right = width - 8;
    const top = 10;
    const bottom = height - 27;
    const slot = (right - left) / labels.length;
    if (slot <= 0) return;
    const y = value => bottom - (value - axis.low) / (axis.high - axis.low) * (bottom - top);
    positions = labels.map((_, index) => left + slot * (index + .5));

    context.strokeStyle = color('--sw-line');
    context.fillStyle = color('--sw-muted');
    context.lineWidth = 1;
    context.textBaseline = 'middle';
    context.textAlign = 'right';
    for (const tick of axis.ticks) {
      const level = y(tick);
      context.beginPath();
      context.moveTo(left, level);
      context.lineTo(right, level);
      context.stroke();
      context.fillText(format(tick), left - 8, level);
    }
    context.textAlign = 'center';
    const labelWidth = Math.max(...shortLabels.map(label => context.measureText(label).width)) + 12;
    const labelInterval = Math.max(1, Math.ceil(labelWidth / slot));
    positions.forEach((x, index) => {
      const last = labels.length - 1;
      if (index === last || (index % labelInterval === 0 && index <= last - labelInterval)) {
        context.fillText(shortLabels[index], x, bottom + 15);
      }
    });

    if (type === 'line') {
      context.strokeStyle = color('--atlas-graph-guide');
      context.setLineDash([3, 4]);
      context.beginPath();
      context.moveTo(positions[selected], top);
      context.lineTo(positions[selected], bottom);
      context.stroke();
      context.setLineDash([]);
      series.forEach((item, index) => drawLine(context, item, positions, y, palette[index % palette.length], selected, series.length === 1 ? axis : null));
    } else {
      drawBars(context, { stacked: type === 'stacked', series, marks: positions, y, slot, palette, selected });
    }
  }

  function inspect(index) {
    selected = Math.min(labels.length - 1, Math.max(0, index));
    caption.replaceChildren(graphElement('strong', '', labels[selected]));
    for (const item of series) caption.append(graphElement('span', '', `${item.label}: ${format(item.values[selected])}`));
    paint();
  }

  function inspectPointer(event) {
    if (!positions.length) return;
    const x = event.clientX - plot.getBoundingClientRect().left;
    let nearest = 0;
    for (let index = 1; index < positions.length; index++) {
      if (Math.abs(positions[index] - x) < Math.abs(positions[nearest] - x)) nearest = index;
    }
    if (nearest !== selected) inspect(nearest);
  }
  plot.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') inspectPointer(event);
  });
  plot.addEventListener('click', inspectPointer);
  plot.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': inspect(selected - 1); break;
      case 'ArrowRight': inspect(selected + 1); break;
      case 'Home': inspect(0); break;
      case 'End': inspect(labels.length - 1); break;
      default: return;
    }
    event.preventDefault();
  });

  const theme = new MutationObserver(paint);
  const size = new ResizeObserver(() => {
    if (figure.isConnected) paint();
    else {
      size.disconnect();
      theme.disconnect();
    }
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  size.observe(plot);
  inspect(selected);
  return figure;
}
