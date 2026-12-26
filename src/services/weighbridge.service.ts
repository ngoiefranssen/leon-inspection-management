import type { WeighbridgeEntry, CreateWeighbridgePayload, UpdateWeighbridgePayload, WeighbridgeFilters, PaginatedResponse } from '@/types';
import { mockWeighbridge } from '@/mock/data';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let entries = [...mockWeighbridge];

export const WeighbridgeService = {
  async getAll(filters?: WeighbridgeFilters, page = 1, limit = 20): Promise<PaginatedResponse<WeighbridgeEntry>> {
    await delay(600);
    let data = [...entries];
    if (filters?.search) {
      const s = filters.search.toLowerCase();
      data = data.filter((e) => e.truckNumber.toLowerCase().includes(s) || e.referenceNumber?.toLowerCase().includes(s));
    }
    if (filters?.status) data = data.filter((e) => e.status === filters.status);
    const total = data.length;
    return { data: data.slice((page - 1) * limit, page * limit), meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async getById(id: string): Promise<WeighbridgeEntry> {
    await delay(400);
    const entry = entries.find((e) => e.id === id);
    if (!entry) throw new Error('Weighbridge entry not found');
    return entry;
  },

  async create(payload: CreateWeighbridgePayload): Promise<WeighbridgeEntry> {
    await delay(800);
    const netWeight = payload.grossWeight - payload.tareWeight;
    const newEntry: WeighbridgeEntry = {
      id: 'wb-' + Date.now(),
      truckId: payload.truckId,
      truckNumber: 'HH-NEW',
      trailerNumber: 'TRL-NEW',
      operatorId: 'u5',
      operatorName: 'Robert Kasongo',
      warehouseId: payload.warehouseId,
      warehouseName: 'Lubumbashi Central',
      grossWeight: payload.grossWeight,
      tareWeight: payload.tareWeight,
      netWeight,
      unit: payload.unit,
      status: 'completed',
      referenceNumber: 'WB-' + new Date().getFullYear() + '-' + String(entries.length + 1).padStart(4, '0'),
      inspectionId: payload.inspectionId,
      weighedAt: new Date().toISOString(),
      notes: payload.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    return newEntry;
  },

  async update(id: string, payload: UpdateWeighbridgePayload): Promise<WeighbridgeEntry> {
    await delay(600);
    const idx = entries.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Entry not found');
    const updated = {
      ...entries[idx],
      ...payload,
      netWeight: (payload.grossWeight ?? entries[idx].grossWeight) - (payload.tareWeight ?? entries[idx].tareWeight),
      updatedAt: new Date().toISOString(),
    };
    entries[idx] = updated;
    return updated;
  },

  async void(id: string): Promise<void> {
    await delay(500);
    const idx = entries.findIndex((e) => e.id === id);
    if (idx !== -1) entries[idx].status = 'voided';
  },
};
