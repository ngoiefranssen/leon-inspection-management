import type { TruckType } from '../types/truck.types';
import { canonicalOperationSlug } from '../utils/operationSlug';

/** The three weighbridges share this list. Adding a fourth means updating this one place. */
export const WEIGHTBRIDGE_SLUGS = ['weightbridge-bulk', 'weightbridge-mnn', 'weightbridge-packaging'];
export const OFFLOADING_SLUGS = ['offloading-bulk', 'offloading-mnn', 'offloading-packaging'];
export const LOADING_SLUGS = ['loading-packaging'];

export type WeighbridgeSlug = 'weightbridge-bulk' | 'weightbridge-mnn' | 'weightbridge-packaging';
export type OffloadingSlug = 'offloading-bulk' | 'offloading-mnn' | 'offloading-packaging';
export type LoadingSlug = 'loading-packaging';

export const WEIGHBRIDGE_PHOTO_GRID_COUNT = 4;
export const OFFLOADING_PHOTO_GRID_COUNT = 2;

export const WEIGHBRIDGE_TRUCK_TYPE: Record<WeighbridgeSlug, TruckType> = {
  'weightbridge-bulk': 'bulk',
  'weightbridge-mnn': 'mnn',
  'weightbridge-packing': 'packing',
};

export const OPERATION_TRUCK_TYPE: Record<string, TruckType> = {
  ...WEIGHBRIDGE_TRUCK_TYPE,
  'offloading-bulk': 'bulk',
  'offloading-mnn': 'mnn',
  'offloading-packaging': 'packaging',
  'loading-packaging': 'packaging',
};

export type FollowTab = 'all' | 'in_transit' | 'success';

export const WEIGHBRIDGE_TABS: { id: FollowTab; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'in_transit', label: 'IN TRANSIT' },
  { id: 'success', label: 'SUCCESS' },
];

export function isWeighbridgeSlug(slug: string | undefined): slug is WeighbridgeSlug {
  const canonical = canonicalOperationSlug(slug);
  return !!canonical && (WEIGHTBRIDGE_SLUGS as readonly string[]).includes(canonical);
}

export function isOffloadingSlug(slug: string | undefined): slug is OffloadingSlug {
  const canonical = canonicalOperationSlug(slug);
  return !!canonical && (OFFLOADING_SLUGS as readonly string[]).includes(canonical);
}

export function isLoadingSlug(slug: string | undefined): slug is LoadingSlug {
  const canonical = canonicalOperationSlug(slug);
  return !!canonical && (LOADING_SLUGS as readonly string[]).includes(canonical);
}

/** Weighbridges, offloadings and loading packaging share the dossier flow. Records stay keyed by slug. */
export function isDossierSlug(slug: string | undefined): slug is WeighbridgeSlug | OffloadingSlug | LoadingSlug {
  return isWeighbridgeSlug(slug) || isOffloadingSlug(slug) || isLoadingSlug(slug);
}

export function defaultPhotoGridCount(slug: string | undefined) {
  return isOffloadingSlug(slug) || isLoadingSlug(slug) ? OFFLOADING_PHOTO_GRID_COUNT : WEIGHBRIDGE_PHOTO_GRID_COUNT;
}

export function dossierSiteName(slug: string | undefined) {
  if (isLoadingSlug(slug)) return 'loading';
  if (isOffloadingSlug(slug)) return 'offloading';
  return 'weightbridge';
}

export function truckTypeForOperation(slug: string | undefined) {
  const canonical = canonicalOperationSlug(slug);
  return canonical ? OPERATION_TRUCK_TYPE[canonical] : undefined;
}

export function weighbridgeSlugForTruckType(type: TruckType | string | undefined): WeighbridgeSlug | undefined {
  if (!type) return undefined;
  const normalized = type === 'packing' || type === 'loading' ? 'packaging' : type;
  return (Object.keys(WEIGHBRIDGE_TRUCK_TYPE) as WeighbridgeSlug[])
    .find((slug) => WEIGHBRIDGE_TRUCK_TYPE[slug] === normalized);
}

export function trucksForTab<T extends { id: string }>(
  trucks: T[],
  tab: FollowTab,
  isConfirmed: (id: string) => boolean,
) {
  if (tab === 'all') return trucks;
  return trucks.filter((truck) => isConfirmed(truck.id) === (tab === 'success'));
}

export function allVisibleSelected(visibleIds: string[], selectedIds: string[]) {
  return visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
}
