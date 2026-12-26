import type { ID, Timestamp } from './common.types';

export type Country = {
  id: ID;
  name: string;
  code: string; // ISO 3166-1 alpha-2
  flag?: string; // emoji or URL
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Department = {
  id: ID;
  name: string;
  code: string;
  description?: string;
  warehouseId: ID;
  warehouseName: string;
  managerId?: ID;
  managerName?: string;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Warehouse = {
  id: ID;
  name: string;
  code: string;
  address: string;
  city: string;
  countryId: ID;
  countryName: string;
  capacity?: number;
  managerId?: ID;
  managerName?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Role = {
  id: ID;
  name: string;
  code: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Task = {
  id: ID;
  title: string;
  description?: string;
  assignedToId: ID;
  assignedToName: string;
  assignedById: ID;
  assignedByName: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  dueDate?: Timestamp;
  completedAt?: Timestamp;
  truckId?: ID;
  truckNumber?: string;
  warehouseId?: ID;
  warehouseName?: string;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
