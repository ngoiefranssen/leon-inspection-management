import type { ID, PhotoItem, Timestamp } from './common.types';

export type PhotoGrid = {
  id: ID;
  title: string;
  photo?: PhotoItem;
  removable?: boolean;
  indexNumber?: number;
  /** Date and index are drawn into the photo file, as on a timestamp camera. */
  footerStamped?: boolean;
};

export type WeighbridgePdfKind = 'imported' | 'generated';

export type StoredPdf = {
  id: ID;
  name: string;
  uploadedAt: Timestamp;
  kind: WeighbridgePdfKind;
  bytes: Uint8Array;
  indexNumber?: number;
  comment?: string;
};

export type WeighbridgeDossier = {
  truckId: ID;
  slug: string;
  photoGrids: PhotoGrid[];
  confirmedAt?: Timestamp;
  comment?: string;
};
