import type { PhotoGrid } from './weighbridgeDocumentation.types';

export type DamageSlug = 'damage';
export type DamageType = 'mnn' | 'packaging';

export type DamageRecord = {
  id: string;
  slug: DamageSlug;
  damageType: DamageType;
  comment: string;
  photoGrids: PhotoGrid[];
  registeredAt: string;
  createdAt: string;
  updatedAt: string;
};

export type DamageInput = {
  slug: DamageSlug;
  damageType: DamageType;
  comment?: string;
  photoGrids: PhotoGrid[];
  registeredAt?: string;
};
