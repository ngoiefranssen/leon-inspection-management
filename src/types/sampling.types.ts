import type { PhotoGrid } from './weighbridgeDocumentation.types';

export type SamplingSlug = 'sampling';
export type SamplingType = 'mnn' | 'packaging';

export type SamplingRecord = {
  id: string;
  slug: SamplingSlug;
  sampleNumber: string;
  samplingType: SamplingType;
  boatName: string;
  totalWeight: number;
  comment?: string;
  photoGrids: PhotoGrid[];
  registeredAt: string;
  createdAt: string;
  updatedAt: string;
};

export type SamplingInput = {
  slug: SamplingSlug;
  sampleNumber?: string;
  samplingType: SamplingType;
  boatName: string;
  totalWeight: number;
  comment?: string;
  photoGrids: PhotoGrid[];
  registeredAt?: string;
};
