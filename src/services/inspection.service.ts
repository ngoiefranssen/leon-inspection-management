import type { Inspection, CreateInspectionPayload, AddInspectionRecordPayload, InspectionFilters, PaginatedResponse } from '@/types';
import { mockInspections } from '@/mock/data';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let inspections = [...mockInspections];

export const InspectionService = {
  async getAll(filters?: InspectionFilters, page = 1, limit = 20): Promise<PaginatedResponse<Inspection>> {
    await delay(600);
    let data = [...inspections];
    if (filters?.search) {
      const s = filters.search.toLowerCase();
      data = data.filter((i) => i.truckNumber.toLowerCase().includes(s) || i.inspectorName.toLowerCase().includes(s));
    }
    if (filters?.status) data = data.filter((i) => i.status === filters.status);
    if (filters?.truckId) data = data.filter((i) => i.truckId === filters.truckId);
    const total = data.length;
    return { data: data.slice((page - 1) * limit, page * limit), meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async getById(id: string): Promise<Inspection> {
    await delay(400);
    const inspection = inspections.find((i) => i.id === id);
    if (!inspection) throw new Error('Inspection not found');
    return inspection;
  },

  async create(payload: CreateInspectionPayload): Promise<Inspection> {
    await delay(800);
    const newInspection: Inspection = {
      id: 'i-' + Date.now(),
      truckId: payload.truckId,
      truckNumber: 'HH-NEW',
      trailerNumber: 'TRL-NEW',
      inspectorId: 'u4',
      inspectorName: 'Adèle Lumumba',
      warehouseId: payload.warehouseId,
      warehouseName: 'Lubumbashi Central',
      departmentId: payload.departmentId,
      departmentName: 'Inspection',
      status: 'in_progress',
      records: [],
      totalRecords: 0,
      startedAt: new Date().toISOString(),
      notes: payload.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    inspections.unshift(newInspection);
    return newInspection;
  },

  async addRecord(payload: AddInspectionRecordPayload): Promise<Inspection> {
    await delay(500);
    const idx = inspections.findIndex((i) => i.id === payload.inspectionId);
    if (idx === -1) throw new Error('Inspection not found');
    const record = {
      id: 'ir-' + Date.now(),
      sealNumber: payload.sealNumber,
      subLotNumber: payload.subLotNumber,
      photo: payload.photo,
      notes: payload.notes,
      createdAt: new Date().toISOString(),
    };
    inspections[idx].records.push(record);
    inspections[idx].totalRecords += 1;
    inspections[idx].updatedAt = new Date().toISOString();
    return inspections[idx];
  },

  async complete(id: string): Promise<Inspection> {
    await delay(600);
    const idx = inspections.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Inspection not found');
    inspections[idx].status = 'completed';
    inspections[idx].completedAt = new Date().toISOString();
    inspections[idx].updatedAt = new Date().toISOString();
    return inspections[idx];
  },

  async delete(id: string): Promise<void> {
    await delay(500);
    inspections = inspections.filter((i) => i.id !== id);
  },
};
