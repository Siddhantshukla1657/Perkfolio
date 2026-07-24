import type { ClassificationBucket } from '../types';

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrencyFull(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function getClassificationColor(bucket: ClassificationBucket): string {
  switch (bucket) {
    case 'Unaware': return 'var(--color-unaware)';
    case 'Mismatched': return 'var(--color-mismatched)';
    case 'Near-miss': return 'var(--color-nearmiss)';
  }
}

export function getClassificationCSSClass(bucket: ClassificationBucket): string {
  switch (bucket) {
    case 'Unaware': return 'unaware';
    case 'Mismatched': return 'mismatched';
    case 'Near-miss': return 'near-miss';
  }
}

export function getDecayPercentage(daysToExpiry: number, maxDays: number = 365): number {
  return Math.max(0, Math.min(100, (daysToExpiry / maxDays) * 100));
}

export function getBoxSizeClass(value: number): string {
  if (value >= 800) return 'heatmap__box--xl';
  if (value >= 500) return 'heatmap__box--lg';
  return '';
}

export function sortByUrgency<T extends { daysToExpiry: number; unclaimedValue: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    // Primary: soonest expiry
    const expiryDiff = a.daysToExpiry - b.daysToExpiry;
    if (expiryDiff !== 0) return expiryDiff;
    // Tiebreaker: highest value
    return b.unclaimedValue - a.unclaimedValue;
  });
}
