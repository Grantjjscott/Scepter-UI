import { createGraph } from '../graph.mjs';
import { checkInDate, checkInRows } from './check-in-data.mjs';

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const dates = entries => ({
  labels: entries.map(entry => checkInDate.format(new Date(entry.date))),
  shortLabels: entries.map(entry => shortDate.format(new Date(entry.date)))
});

export function createWeightGraph({ id = 'weight-graph', entries = [...checkInRows].reverse(), embedded = false } = {}) {
  return createGraph({
    id, title: 'Weight trend', description: 'Weekly check-ins across the selected period.',
    ...dates(entries), labelHeading: 'Check-in', unit: 'kg',
    series: [{ label: 'Weight', values: entries.map(entry => entry.weight) }],
    showData: !embedded, embedded
  });
}

export function createComparisonGraph() {
  return createGraph({
    id: 'comparison-graph', type: 'grouped', title: 'Circumference comparison',
    description: 'Sample measurements for two physiques on the same scale.',
    labels: ['Chest', 'Waist', 'Hips'], labelHeading: 'Measurement', unit: 'cm',
    series: [
      { label: 'Your body', values: [101, 82, 98] },
      { label: 'Reference', values: [108, 85, 102] }
    ]
  });
}

export function createCompositionGraph() {
  const entries = checkInRows.filter(entry => entry.bodyFat != null).slice(0, 6).reverse();
  const fatMass = entries.map(entry => Math.round(entry.weight * entry.bodyFat) / 100);
  return createGraph({
    id: 'composition-graph', type: 'stacked', title: 'Body composition',
    description: 'Estimated fat mass and fat-free mass from sample check-ins.',
    ...dates(entries), labelHeading: 'Check-in', unit: 'kg',
    series: [
      { label: 'Fat-free mass', values: entries.map((entry, index) => Math.round((entry.weight - fatMass[index]) * 100) / 100) },
      { label: 'Fat mass', values: fatMass }
    ]
  });
}
