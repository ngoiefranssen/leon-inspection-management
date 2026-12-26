import { describe, expect, it } from 'vitest';
import * as rules from './rules';

const trucks = [
  { id: 'a', truckNumber: 'HH-1' },
  { id: 'b', truckNumber: 'HH-2' },
  { id: 'c', truckNumber: 'HH-3' },
];

describe('the three weighbridges', () => {
  it('use one truck type each and the same follow-up tabs', () => {
    expect(rules.WEIGHTBRIDGE_SLUGS).toEqual(['weightbridge-bulk', 'weightbridge-mnn', 'weightbridge-packaging']);
    expect(rules.WEIGHBRIDGE_TRUCK_TYPE).toEqual({
      'weightbridge-bulk': 'bulk',
      'weightbridge-mnn': 'mnn',
      'weightbridge-packaging': 'packaging',
    });
    expect(rules.WEIGHBRIDGE_TABS.map((tab) => tab.id)).toEqual(['all', 'in_transit', 'success']);
  });

  it('apply the same confirmation rule on every slug', () => {
    const confirmed = new Set(['b']);
    const isConfirmed = (id: string) => confirmed.has(id);

    for (const slug of rules.WEIGHTBRIDGE_SLUGS) {
      expect(rules.isWeighbridgeSlug(slug)).toBe(true);
      expect(rules.truckTypeForOperation(slug)).toBe(rules.WEIGHBRIDGE_TRUCK_TYPE[slug]);
      expect(rules.trucksForTab(trucks, 'all', isConfirmed).map((truck) => truck.id)).toEqual(['a', 'b', 'c']);
      expect(rules.trucksForTab(trucks, 'in_transit', isConfirmed).map((truck) => truck.id)).toEqual(['a', 'c']);
      expect(rules.trucksForTab(trucks, 'success', isConfirmed).map((truck) => truck.id)).toEqual(['b']);
    }
  });

  it('keeps offloading and unknown modules outside the weighbridge identity', () => {
    expect(rules.isWeighbridgeSlug('offloading-bulk')).toBe(false);
    expect(rules.isWeighbridgeSlug('offloading-mnn')).toBe(false);
    expect(rules.isWeighbridgeSlug('offloading-packaging')).toBe(false);
    expect(rules.isWeighbridgeSlug('weightbridge-packing')).toBe(true);
    expect(rules.isWeighbridgeSlug(undefined)).toBe(false);
    expect(rules.truckTypeForOperation('offloading-mnn')).toBe('mnn');
    expect(rules.truckTypeForOperation(undefined)).toBeUndefined();
    expect(rules.truckTypeForOperation('dashboard')).toBeUndefined();
    expect(rules.weighbridgeSlugForTruckType('bulk')).toBe('weightbridge-bulk');
    expect(rules.weighbridgeSlugForTruckType('mnn')).toBe('weightbridge-mnn');
    expect(rules.weighbridgeSlugForTruckType('packaging')).toBe('weightbridge-packaging');
    expect(rules.weighbridgeSlugForTruckType('packing')).toBe('weightbridge-packaging');
    expect(rules.truckTypeForOperation('weightbridge-packing')).toBe('packaging');
    expect(rules.weighbridgeSlugForTruckType(undefined)).toBeUndefined();
  });

  it('gives the three offloadings the same dossier flow with two default grids', () => {
    expect(rules.OFFLOADING_SLUGS).toEqual(['offloading-bulk', 'offloading-mnn', 'offloading-packaging']);
    expect(rules.WEIGHBRIDGE_PHOTO_GRID_COUNT).toBe(4);
    expect(rules.OFFLOADING_PHOTO_GRID_COUNT).toBe(2);

    for (const slug of rules.OFFLOADING_SLUGS) {
      expect(rules.isOffloadingSlug(slug)).toBe(true);
      expect(rules.isWeighbridgeSlug(slug)).toBe(false);
      expect(rules.isDossierSlug(slug)).toBe(true);
      expect(rules.defaultPhotoGridCount(slug)).toBe(2);
      expect(rules.truckTypeForOperation(slug)).toBe(slug.replace('offloading-', ''));
    }

    for (const slug of rules.WEIGHTBRIDGE_SLUGS) {
      expect(rules.isOffloadingSlug(slug)).toBe(false);
      expect(rules.isDossierSlug(slug)).toBe(true);
      expect(rules.defaultPhotoGridCount(slug)).toBe(4);
    }

    expect(rules.isOffloadingSlug(undefined)).toBe(false);
    expect(rules.isOffloadingSlug('sampling-mnn')).toBe(false);
    expect(rules.isDossierSlug(undefined)).toBe(false);
    expect(rules.isDossierSlug('sampling-mnn')).toBe(false);
    expect(rules.defaultPhotoGridCount(undefined)).toBe(4);
    expect(rules.defaultPhotoGridCount('sampling-mnn')).toBe(4);
  });

  it('gives loading packaging the offloading dossier flow with two default grids', () => {
    expect(rules.LOADING_SLUGS).toEqual(['loading-packaging']);
    expect(rules.isLoadingSlug('loading-packaging')).toBe(true);
    expect(rules.isLoadingSlug('loading-packing')).toBe(true);
    expect(rules.isLoadingSlug(undefined)).toBe(false);
    expect(rules.isLoadingSlug('offloading-packaging')).toBe(false);
    expect(rules.isWeighbridgeSlug('loading-packaging')).toBe(false);
    expect(rules.isOffloadingSlug('loading-packaging')).toBe(false);
    expect(rules.isDossierSlug('loading-packaging')).toBe(true);
    expect(rules.defaultPhotoGridCount('loading-packaging')).toBe(2);
    expect(rules.truckTypeForOperation('loading-packaging')).toBe('packaging');
    expect(rules.weighbridgeSlugForTruckType('loading')).toBe('weightbridge-packaging');
    expect(rules.dossierSiteName('loading-packaging')).toBe('loading');
    expect(rules.dossierSiteName('offloading-mnn')).toBe('offloading');
    expect(rules.dossierSiteName('weightbridge-bulk')).toBe('weightbridge');
    expect(rules.dossierSiteName(undefined)).toBe('weightbridge');
  });

  it('selects every visible success truck together', () => {
    expect(rules.allVisibleSelected(['b'], ['b', 'z'])).toBe(true);
    expect(rules.allVisibleSelected(['b', 'c'], ['b'])).toBe(false);
    expect(rules.allVisibleSelected([], ['b'])).toBe(false);
  });
});
