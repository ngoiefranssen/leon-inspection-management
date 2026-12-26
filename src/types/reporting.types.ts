import type { ID, Timestamp } from './common.types';

export type NotificationType =
  | 'truck_arrived'
  | 'inspection_required'
  | 'inspection_completed'
  | 'weighbridge_required'
  | 'weighbridge_completed'
  | 'task_assigned'
  | 'task_overdue'
  | 'system'
  | 'alert'
  | 'info';

export type Notification = {
  id: ID;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  userId: ID;
  relatedEntityId?: ID;
  relatedEntityType?: 'truck' | 'inspection' | 'weighbridge' | 'task';
  actionUrl?: string;
  createdAt: Timestamp;
  readAt?: Timestamp;
};

export type ReportType =
  | 'daily_summary'
  | 'truck_activity'
  | 'inspection_summary'
  | 'weighbridge_summary'
  | 'operator_performance'
  | 'warehouse_utilization'
  | 'custom';

export type Report = {
  id: ID;
  title: string;
  type: ReportType;
  description?: string;
  generatedBy: string;
  generatedById: ID;
  warehouseId?: ID;
  warehouseName?: string;
  dateFrom: Timestamp;
  dateTo: Timestamp;
  status: 'pending' | 'ready' | 'failed';
  fileUrl?: string;
  summary?: ReportSummary;
  createdAt: Timestamp;
};

export type ReportSummary = {
  totalTrucks: number;
  totalInspections: number;
  totalWeighbridgeEntries: number;
  totalWeight: number;
  averageWeight: number;
  pendingOperations: number;
  completedOperations: number;
  chartData?: ChartDataPoint[];
};

export type ChartDataPoint = {
  label: string;
  value: number;
  color?: string;
};

export type AuditLog = {
  id: ID;
  userId: ID;
  userName: string;
  action: string;
  entityType: string;
  entityId?: ID;
  entityName?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Timestamp;
};
