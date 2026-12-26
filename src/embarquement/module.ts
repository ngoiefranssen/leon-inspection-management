import type { EmbarquementSlug, WorkShift } from '../types/embarquement.types';
import { canonicalOperationSlug } from '../utils/operationSlug';

export const EMBARQUEMENT_SLUGS = ['embarquement'] as const;
export const EMBARQUEMENT_GRID_COUNT = 2;

export const SHIFT_OPTIONS: { value: WorkShift; label: string }[] = [
  { value: 'day', label: 'Shift Day' },
  { value: 'night', label: 'Shift Night' },
];

export function isEmbarquementSlug(slug: string | undefined): slug is EmbarquementSlug {
  const canonical = canonicalOperationSlug(slug);
  return !!canonical && (EMBARQUEMENT_SLUGS as readonly string[]).includes(canonical);
}

export function labelForShift(shift: string | undefined) {
  return SHIFT_OPTIONS.find((option) => option.value === shift)?.label ?? shift ?? '';
}
