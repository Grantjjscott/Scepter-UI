export const checkInDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const checkInColumns = [
  { key: 'date', label: 'Check-in', rowHeader: true, sortable: true, format: value => checkInDate.format(new Date(value)) },
  { key: 'weight', label: 'Weight', numeric: true, sortable: true, format: value => `${value.toFixed(1)} kg` },
  { key: 'waist', label: 'Waist', numeric: true, sortable: true, format: value => `${value.toFixed(1)} cm` },
  { key: 'bodyFat', label: 'Body fat', numeric: true, sortable: true, format: value => `${value.toFixed(1)}%` },
  { key: 'method', label: 'Method', sortable: true }
];

export const checkInRows = [
  ['2026-12-22', 78.6, 82, 18.4, 'Smart scale'],
  ['2026-12-15', 79.1, 82.6, 18.7, 'Smart scale'],
  ['2026-12-08', 79.4, 83.1, 19, 'Smart scale'],
  ['2026-12-01', 80.1, 83.5, 19.3, 'Smart scale'],
  ['2026-11-24', 80.3, 84, null, 'Scale and tape'],
  ['2026-11-17', 80, 84.2, 19.6, 'Smart scale'],
  ['2026-11-10', 80.6, 84.3, 19.8, 'Smart scale'],
  ['2026-11-03', 81.2, 85.1, null, 'Scale and tape'],
  ['2026-10-27', 81.5, 85.4, 20.2, 'Smart scale'],
  ['2026-10-20', 82.2, 85.7, 20.6, 'Smart scale'],
  ['2026-10-13', 82, 86.1, 20.8, 'Smart scale'],
  ['2026-10-06', 82.7, 86.4, 21, 'Smart scale']
].map(([date, weight, waist, bodyFat, method]) => ({ date, weight, waist, bodyFat, method }));
