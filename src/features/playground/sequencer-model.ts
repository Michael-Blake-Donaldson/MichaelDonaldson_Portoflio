export const stepCount = 8;
export const gridMilliseconds = 125;
export const recordedHits = [65, 415, 590, 935] as const;

export function quantizePattern(hits: readonly number[], choices: readonly number[]) {
  if (hits.length !== choices.length || hits.length === 0 || hits.length > stepCount) return null;
  if (Array.from(hits).some((time) => !Number.isFinite(time) || time < 0 || time >= stepCount * gridMilliseconds)
    || Array.from(choices).some((step) => !Number.isInteger(step) || step < 0 || step >= stepCount)) return null;

  const events = hits.map((original, index) => {
    const nearest = Math.min(stepCount - 1, Math.round(original / gridMilliseconds));
    const selected = choices[index];
    const selectedTime = selected * gridMilliseconds;
    return { original, nearest, selected, selectedTime, correction: selectedTime - original };
  });
  const matched = events.filter((event) => event.selected === event.nearest).length;
  return { matched, events };
}
