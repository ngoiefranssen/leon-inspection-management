import type { BoatSlug, BoatStatus } from '../types/boat.types';
import { canonicalOperationSlug } from '../utils/operationSlug';

export const BOAT_SLUGS = ['boat'] as const;

export const BOAT_STATUS_OPTIONS: { value: BoatStatus; label: string }[] = [
  { value: 'validated', label: 'Valider' },
  { value: 'in_process', label: 'In Progress' },
];

export function isBoatSlug(slug: string | undefined): slug is BoatSlug {
  const canonical = canonicalOperationSlug(slug);
  return !!canonical && (BOAT_SLUGS as readonly string[]).includes(canonical);
}

export function labelForBoatStatus(status: string | undefined) {
  return BOAT_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status ?? '';
}
