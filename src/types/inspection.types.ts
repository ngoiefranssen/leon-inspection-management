import type { ID, Timestamp, PhotoItem } from './common.types';

export type InspectionStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';

export type InspectionRecord = {
  id: ID;
  sealNumber: string;
  subLotNumber: string;
  photo: PhotoItem;
  notes?: string;
  createdAt: Timestamp;
};

export type Inspection = {
  id: ID;
  truckId: ID;
  truckNumber: string;
  trailerNumber: string;
  inspectorId: ID;
  inspectorName: string;
  warehouseId: ID;
  warehouseName: string;
  departmentId: ID;
  departmentName: string;
  status: InspectionStatus;
  records: InspectionRecord[];
  totalRecords: number;
  startedAt?: Timestamp;
  completedAt?: Timestamp;
  notes?: string;
  pdfUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type CreateInspectionPayload = {
  truckId: ID;
  warehouseId: ID;
  departmentId: ID;
  notes?: string;
};

export type AddInspectionRecordPayload = {
  inspectionId: ID;
  sealNumber: string;
  subLotNumber: string;
  photo: PhotoItem;
  notes?: string;
};

export type InspectionFilters = {
  search?: string;
  status?: InspectionStatus;
  truckId?: ID;
  warehouseId?: ID;
  inspectorId?: ID;
  dateFrom?: Timestamp;
  dateTo?: Timestamp;
};
