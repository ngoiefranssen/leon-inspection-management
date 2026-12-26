import type { DamageSlug, DamageType } from '../types/damage.types';
import { canonicalOperationSlug } from '../utils/operationSlug';

export const DAMAGE_SLUGS = ['damage'] as const;
export const DAMAGE_GRID_COUNT = 2;

export const DAMAGE_TYPE_OPTIONS: { value: DamageType; label: string }[] = [
  { value: 'mnn', label: 'MNN' },
  { value: 'packaging', label: 'Packaging' },
];

export function isDamageSlug(slug: string | undefined): slug is DamageSlug {
  const canonical = canonicalOperationSlug(slug);
  return !!canonical && (DAMAGE_SLUGS as readonly string[]).includes(canonical);
}

export function labelForDamageType(type: string | undefined) {
  return DAMAGE_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type ?? '';
}
