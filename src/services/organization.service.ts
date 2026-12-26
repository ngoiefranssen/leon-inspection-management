import type { User, PaginatedResponse } from '@/types';
import type { Country, Warehouse, Department, Role } from '@/types';
import { mockUsers, mockCountries, mockWarehouses, mockDepartments, mockRoles } from '@/mock/data';
import { mockDashboardData } from '@/mock/data';
import type { DashboardData } from '@/types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const UserService = {
  async getAll(page = 1, limit = 20): Promise<PaginatedResponse<User>> {
    await delay(600);
    return { data: mockUsers.slice((page - 1) * limit, page * limit), meta: { page, limit, total: mockUsers.length, totalPages: Math.ceil(mockUsers.length / limit) } };
  },
  async getById(id: string): Promise<User> {
    await delay(400);
    const user = mockUsers.find((u) => u.id === id);
    if (!user) throw new Error('User not found');
    return user;
  },
};

export const CountryService = {
  async getAll(): Promise<Country[]> {
    await delay(300);
    return mockCountries;
  },
};

export const WarehouseService = {
  async getAll(): Promise<Warehouse[]> {
    await delay(300);
    return mockWarehouses;
  },
  async getById(id: string): Promise<Warehouse> {
    await delay(300);
    const wh = mockWarehouses.find((w) => w.id === id);
    if (!wh) throw new Error('Warehouse not found');
    return wh;
  },
};

export const DepartmentService = {
  async getAll(warehouseId?: string): Promise<Department[]> {
    await delay(300);
    if (warehouseId) return mockDepartments.filter((d) => d.warehouseId === warehouseId);
    return mockDepartments;
  },
};

export const RoleService = {
  async getAll(): Promise<Role[]> {
    await delay(300);
    return mockRoles;
  },
};

export const DashboardService = {
  async getData(): Promise<DashboardData> {
    await delay(700);
    return mockDashboardData;
  },
};
