import { labelForTruckType, type Truck, type TruckHistory, type CreateTruckPayload, type UpdateTruckPayload, type TruckFilters, type PaginatedResponse } from '@/types';
import { mockTrucks, mockTruckHistory } from '@/mock/data';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const TRUCKS_KEY = 'hh-wms.trucks';
const HISTORY_KEY = 'hh-wms.truck-history';

function readStored<T>(key: string): T | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeTruck(truck: Truck): Truck {
  const type = truck.truckType as string;
  if (type !== 'packing' && type !== 'loading') return truck;
  return { ...truck, truckType: 'packaging' };
}

const storedTrucks = readStored<Truck[]>(TRUCKS_KEY);
let trucks: Truck[] = (storedTrucks ?? [...mockTrucks]).map(normalizeTruck);
let history: TruckHistory[] = readStored<TruckHistory[]>(HISTORY_KEY) ?? [...mockTruckHistory];
if (storedTrucks?.some((truck) => {
  const type = truck.truckType as string;
  return type === 'packing' || type === 'loading';
})) persistTrucks();

function persistTrucks() {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(TRUCKS_KEY, JSON.stringify(trucks));
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function recordHistory(entry: Omit<TruckHistory, 'id' | 'createdAt'>) {
  history.unshift({
    ...entry,
    id: 'th-' + Date.now(),
    createdAt: new Date().toISOString(),
  });
  persistTrucks();
}

export const TruckService = {
  async getAll(filters?: TruckFilters, page = 1, limit = 20): Promise<PaginatedResponse<Truck>> {
    await delay(600);
    let data = [...trucks];
    if (filters?.search) {
      const s = filters.search.toLowerCase();
      data = data.filter(
        (t) =>
          t.truckNumber.toLowerCase().includes(s) ||
          t.name?.toLowerCase().includes(s) ||
          t.trailerNumber.toLowerCase().includes(s) ||
          t.licensePlate.toLowerCase().includes(s) ||
          t.operatorName.toLowerCase().includes(s)
      );
    }
    if (filters?.status) data = data.filter((t) => t.status === filters.status);
    if (filters?.truckType) data = data.filter((t) => t.truckType === filters.truckType);
    if (filters?.dateFrom || filters?.dateTo) {
      const from = filters.dateFrom ? new Date(filters.dateFrom).getTime() : Number.NEGATIVE_INFINITY;
      const to = filters.dateTo ? new Date(filters.dateTo).getTime() : Number.POSITIVE_INFINITY;
      data = data.filter((t) => {
        const registered = new Date(t.registrationDate).getTime();
        return registered >= from && registered <= to;
      });
    }
    if (filters?.warehouseId) data = data.filter((t) => t.warehouseId === filters.warehouseId);
    if (filters?.departmentId) data = data.filter((t) => t.departmentId === filters.departmentId);
    const total = data.length;
    const sliced = data.slice((page - 1) * limit, page * limit);
    return { data: sliced, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async getById(id: string): Promise<Truck> {
    await delay(400);
    const truck = trucks.find((t) => t.id === id);
    if (!truck) throw new Error('Truck not found');
    return truck;
  },

  async create(payload: CreateTruckPayload): Promise<Truck> {
    await delay(800);
    const newTruck: Truck = {
      ...payload,
      id: 't-' + Date.now(),
      status: payload.status ?? 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    trucks.unshift(newTruck);
    recordHistory({
      truckId: newTruck.id,
      truckNumber: newTruck.truckNumber,
      eventType: 'registration',
      description: `${newTruck.name ?? newTruck.truckNumber} registered`,
      performedBy: newTruck.operatorName || 'System',
      performedById: newTruck.operatorId,
    });
    return newTruck;
  },

  async update(id: string, payload: UpdateTruckPayload): Promise<Truck> {
    const idx = trucks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Truck not found');
    const previous = trucks[idx];
    const next = { ...previous, ...payload, updatedAt: new Date().toISOString() };
    trucks[idx] = next;
    const changes: string[] = [];
    if ('name' in payload && (payload.name ?? '') !== (previous.name ?? '')) changes.push(`name → ${payload.name || '—'}`);
    if (payload.truckType && payload.truckType !== previous.truckType) changes.push(`type → ${labelForTruckType(payload.truckType)}`);
    if (payload.trailerNumber !== undefined && payload.trailerNumber !== previous.trailerNumber) {
      changes.push(`truck number → ${payload.trailerNumber || '—'}`);
    }
    if (payload.status && payload.status !== previous.status) changes.push(`status → ${payload.status}`);
    if (payload.truckNumber && payload.truckNumber !== previous.truckNumber) changes.push(`reference → ${payload.truckNumber}`);
    recordHistory({
      truckId: next.id,
      truckNumber: next.truckNumber,
      eventType: payload.status && payload.status !== previous.status ? 'status_change' : 'edit',
      description: changes.length ? changes.join(', ') : 'Truck updated',
      performedBy: next.operatorName || 'System',
      performedById: next.operatorId,
    });
    await delay(600);
    return next;
  },

  async delete(id: string): Promise<void> {
    await delay(500);
    const existing = trucks.find((t) => t.id === id);
    if (!existing) throw new Error('Truck not found');
    trucks = trucks.filter((t) => t.id !== id);
    history = history.filter((item) => item.truckId !== id);
    persistTrucks();
  },

  async getHistory(truckId: string): Promise<TruckHistory[]> {
    await delay(400);
    return history.filter((h) => h.truckId === truckId);
  },
};
