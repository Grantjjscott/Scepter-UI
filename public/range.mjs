/** Keep the filled track in step with native and programmatic range edits. */
export function syncRange(input) {
  const min = Number(input.min || 0), max = Number(input.max || 100)
  const fraction = max > min ? (input.valueAsNumber - min) / (max - min) : 0
  const progress = (100 * Math.min(1, Math.max(0, fraction))).toFixed(2) + '%'
  if (input.style.getPropertyValue('--sw-progress') !== progress) input.style.setProperty('--sw-progress', progress)
}
