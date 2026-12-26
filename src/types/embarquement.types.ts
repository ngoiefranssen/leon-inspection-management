import type { PhotoGrid } from './weighbridgeDocumentation.types';

export type EmbarquementSlug = 'embarquement';
export type WorkShift = 'day' | 'night';

export type EmbarquementRecord = {
  id: string;
  slug: EmbarquementSlug;
  truckId?: string;
  truckNumber: string;
  shift: WorkShift;
  comment?: string;
  photoGrids: PhotoGrid[];
  registeredAt: string;
  createdAt: string;
  updatedAt: string;
};

export type EmbarquementInput = {
  slug: EmbarquementSlug;
  truckId?: string;
  truckNumber: string;
  shift: WorkShift;
  comment?: string;
  photoGrids: PhotoGrid[];
  registeredAt?: string;
};
