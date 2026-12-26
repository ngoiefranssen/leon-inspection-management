import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';
import type {
  EmbarquementInput,
  EmbarquementRecord,
  EmbarquementSlug,
  WorkShift,
} from '@/types/embarquement.types';
import { canonicalOperationSlug } from '@/utils/operationSlug';

function canonicalSlug(slug: string): EmbarquementSlug {
  return (canonicalOperationSlug(slug) ?? slug) as EmbarquementSlug;
}

function normalizeShift(shift?: string): WorkShift {
  return shift === 'night' ? 'night' : 'day';
}

function normalizeRecord(record: EmbarquementRecord & { slug: string }): EmbarquementRecord {
  return {
    ...record,
    slug: canonicalSlug(record.slug),
    truckNumber: record.truckNumber ?? '',
    shift: normalizeShift(record.shift),
    comment: record.comment ?? '',
    photoGrids: Array.isArray(record.photoGrids) ? record.photoGrids : [],
  };
}

const STORAGE_KEY = 'hh-wms.embarquements';
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function readStored(): Array<EmbarquementRecord & { slug: string }> {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<EmbarquementRecord & { slug: string }>;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let records: EmbarquementRecord[] = readStored().map(normalizeRecord);

function persist() {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export const EmbarquementService = {
  async list(slug: EmbarquementSlug): Promise<EmbarquementRecord[]> {
    await delay(200);
    const canonical = canonicalSlug(slug);
    return records
      .filter((record) => record.slug === canonical)
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  },

  async getById(id: string): Promise<EmbarquementRecord> {
    await delay(150);
    const record = records.find((item) => item.id === id);
    if (!record) throw new Error('Embarquement introuvable');
    return record;
  },

  async create(input: EmbarquementInput): Promise<EmbarquementRecord> {
    await delay(300);
    const now = new Date().toISOString();
    const record: EmbarquementRecord = {
      id: `e-${Date.now()}`,
      slug: canonicalSlug(input.slug),
      truckId: input.truckId,
      truckNumber: input.truckNumber.trim().toUpperCase(),
      shift: input.shift,
      comment: input.comment ?? '',
      photoGrids: input.photoGrids,
      registeredAt: input.registeredAt ?? now,
      createdAt: now,
      updatedAt: now,
    };
    records = [record, ...records];
    persist();
    return record;
  },

  async update(id: string, input: {
    truckId?: string;
    truckNumber: string;
    shift: WorkShift;
    comment?: string;
    photoGrids: PhotoGrid[];
  }): Promise<EmbarquementRecord> {
    await delay(250);
    const index = records.findIndex((item) => item.id === id);
    if (index === -1) throw new Error('Embarquement introuvable');
    const next: EmbarquementRecord = {
      ...records[index],
      truckId: input.truckId,
      truckNumber: input.truckNumber.trim().toUpperCase(),
      shift: input.shift,
      comment: input.comment ?? '',
      photoGrids: input.photoGrids,
      updatedAt: new Date().toISOString(),
    };
    records[index] = next;
    persist();
    return next;
  },

  async delete(id: string): Promise<void> {
    await delay(200);
    if (!records.some((item) => item.id === id)) throw new Error('Embarquement introuvable');
    records = records.filter((item) => item.id !== id);
    persist();
  },
};
