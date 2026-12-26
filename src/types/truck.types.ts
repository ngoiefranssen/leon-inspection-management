import type { ID, Timestamp, PhotoItem, StatusType } from './common.types';

export type TruckStatus = 'active' | 'inactive' | 'in_transit' | 'under_inspection' | 'maintenance';

export type TruckType = 'bulk' | 'mnn' | 'packaging' | 'loading';

export const TRUCK_TYPE_OPTIONS: { value: TruckType; label: string }[] = [
  { value: 'bulk', label: 'Bulk' },
  { value: 'mnn', label: 'MNN' },
  { value: 'packaging', label: 'Packaging' },
];

export function labelForTruckType(type: string) {
  if (type === 'packing' || type === 'packaging' || type === 'loading') return 'Packaging';
  return TRUCK_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export type Truck = {
  id: ID;
  name?: string;
  truckType: TruckType;
  truckNumber: string;
  trailerNumber: string;
  licensePlate: string;
  truckPhoto?: PhotoItem;
  trailerPhoto?: PhotoItem;
  klot?: string;
  comment?: string;
  make?: string;
  model?: string;
  year?: number;
  color?: string;
  capacity?: number; // tons
  operatorId: ID;
  operatorName: string;
  warehouseId: ID;
  warehouseName: string;
  departmentId: ID;
  departmentName: string;
  countryId: ID;
  countryName: string;
  status: TruckStatus;
  registrationDate: Timestamp;
  lastInspectionDate?: Timestamp;
  lastWeighbridgeDate?: Timestamp;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type TruckHistory = {
  id: ID;
  truckId: ID;
  truckNumber: string;
  eventType: 'registration' | 'inspection' | 'weighbridge' | 'status_change' | 'edit';
  description: string;
  performedBy: string;
  performedById: ID;
  details?: Record<string, unknown>;
  createdAt: Timestamp;
};

export type CreateTruckPayload = Omit<Truck, 'id' | 'createdAt' | 'updatedAt' | 'status'> & {
  status?: TruckStatus;
};

export type UpdateTruckPayload = Partial<CreateTruckPayload>;

export type TruckFilters = {
  search?: string;
  status?: TruckStatus;
  truckType?: TruckType;
  warehouseId?: ID;
  departmentId?: ID;
  countryId?: ID;
  operatorId?: ID;
  dateFrom?: Timestamp;
  dateTo?: Timestamp;
};
