export function kgToCO2(kg: number): number {
  return kg * 2.5;
}

export function kgToPortions(kg: number): number {
  return Math.round(kg * 2);
}

export function formatMetric(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace('.0', '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace('.0', '')}k`;
  }
  return value.toString();
}
