import { createCard } from '../card.mjs';
import { createCarousel } from '../carousel.mjs';
import { createDateField, localToday } from '../date-field.mjs';
import { createNumberField, createRangeField } from '../inputs.mjs';
import { syncRange } from '../range.mjs';
import { checkInDate, checkInRows } from './check-in-data.mjs';

export function renderCheckInCard({ compact, report }) {
  const today = localToday();
  let date = today;
  const form = document.createElement('form');
  form.id = 'preview-check-in';
  form.className = 'demo-check-in';
  const measurements = document.createElement('div');
  measurements.className = 'demo-check-in-measurements';
  measurements.append(
    createNumberField({ id: 'check-in-weight', label: 'Weight', value: 78.6, unit: 'kg', min: 1, step: .1 }),
    createNumberField({ id: 'check-in-waist', label: 'Waist', value: 82, unit: 'cm', min: 1, step: .1 })
  );
  form.append(
    createDateField({ id: 'check-in-date', label: 'Measurement date', value: today, max: today, onChange: value => { date = value; } }),
    measurements,
    createRangeField({
      id: 'check-in-body-fat', label: 'Body fat estimate', min: 0, max: 100, step: .1, value: 18.4,
      numberInput: { unit: '%' }, format: value => `${value}%`, updateTrack: syncRange
    })
  );
  for (const id of ['check-in-date', 'check-in-weight', 'check-in-waist']) form.querySelector(`#${id}`).required = true;

  const actions = document.createElement('div');
  actions.className = 'demo-check-in-actions';
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'sw-primary';
  submit.setAttribute('form', form.id);
  submit.textContent = 'Preview check-in';
  const feedback = document.createElement('span');
  feedback.setAttribute('role', 'status');
  actions.append(submit, feedback);
  form.addEventListener('submit', event => {
    event.preventDefault();
    feedback.textContent = 'Ready to log';
    report(date);
  });

  return createCard({
    title: 'New check-in', description: 'Record measurements for your progress timeline.', content: form, actions, compact
  });
}

export function renderProgressCarousel({ report, rows = checkInRows.slice(0, 4) }) {
  const selectButtons = [];
  const items = rows.map(row => {
    const date = checkInDate.format(new Date(row.date));
    const metrics = document.createElement('dl');
    metrics.className = 'demo-progress-metrics';
    for (const [name, value] of [['Weight', `${row.weight.toFixed(1)} kg`], ['Waist', `${row.waist.toFixed(1)} cm`], ['Body fat', row.bodyFat == null ? '—' : `${row.bodyFat.toFixed(1)}%`]]) {
      const metric = document.createElement('div');
      const label = document.createElement('dt');
      const measurement = document.createElement('dd');
      label.textContent = name;
      measurement.textContent = value;
      metric.append(label, measurement);
      metrics.append(metric);
    }
    const select = document.createElement('button');
    select.type = 'button';
    select.className = 'demo-progress-action';
    select.textContent = 'Select check-in';
    select.setAttribute('aria-label', `Select ${date} check-in`);
    select.setAttribute('aria-pressed', 'false');
    select.addEventListener('click', () => {
      for (const button of selectButtons) button.setAttribute('aria-pressed', String(button === select));
      report(date);
    });
    selectButtons.push(select);
    return createCard({
      title: date, description: row.method, content: metrics, actions: select, headingLevel: 4
    });
  });
  return createCarousel({ id: 'progress-carousel', title: 'Recent check-ins', items });
}
