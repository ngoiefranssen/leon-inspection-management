import type { ID, Timestamp } from './common.types';

export type WeighbridgeStatus = 'pending' | 'completed' | 'voided';

export type WeighbridgeEntry = {
  id: ID;
  truckId: ID;
  truckNumber: string;
  trailerNumber: string;
  operatorId: ID;
  operatorName: string;
  warehouseId: ID;
  warehouseName: string;
  grossWeight: number; // kg
  tareWeight: number;  // kg
  netWeight: number;   // kg (calculated: gross - tare)
  unit: 'kg' | 'ton';
  status: WeighbridgeStatus;
  weighedAt: Timestamp;
  notes?: string;
  referenceNumber?: string;
  inspectionId?: ID;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type CreateWeighbridgePayload = {
  truckId: ID;
  warehouseId: ID;
  grossWeight: number;
  tareWeight: number;
  unit: 'kg' | 'ton';
  notes?: string;
  inspectionId?: ID;
};

export type UpdateWeighbridgePayload = Partial<CreateWeighbridgePayload>;

export type WeighbridgeFilters = {
  search?: string;
  status?: WeighbridgeStatus;
  truckId?: ID;
  warehouseId?: ID;
  operatorId?: ID;
  dateFrom?: Timestamp;
  dateTo?: Timestamp;
};
