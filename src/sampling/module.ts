import type { SamplingSlug } from '../types/sampling.types';
import { canonicalOperationSlug } from '../utils/operationSlug';

export const SAMPLING_SLUGS = ['sampling'];
export const SAMPLING_GRID_COUNT = 2;

export const SAMPLING_TYPE_OPTIONS = [
  { value: 'mnn', label: 'MNN' },
  { value: 'packaging', label: 'Packaging' },
] as const;

export function isSamplingSlug(slug: string | undefined): slug is SamplingSlug {
  const canonical = canonicalOperationSlug(slug);
  return !!canonical && (SAMPLING_SLUGS as readonly string[]).includes(canonical);
}

export function cleanSampleNumber(value: string) {
  return value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function labelForSamplingType(type: string | undefined) {
  return SAMPLING_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type ?? '';
}
