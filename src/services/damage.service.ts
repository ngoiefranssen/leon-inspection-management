import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';
import type { DamageInput, DamageRecord, DamageSlug, DamageType } from '@/types/damage.types';
import { canonicalOperationSlug } from '@/utils/operationSlug';

function canonicalSlug(slug: string): DamageSlug {
  return (canonicalOperationSlug(slug) ?? slug) as DamageSlug;
}

function normalizeType(type?: string): DamageType {
  return type === 'packaging' ? 'packaging' : 'mnn';
}

function normalizeRecord(record: DamageRecord & { slug: string }): DamageRecord {
  return {
    ...record,
    slug: canonicalSlug(record.slug),
    damageType: normalizeType(record.damageType),
    comment: record.comment ?? '',
    photoGrids: Array.isArray(record.photoGrids) ? record.photoGrids : [],
  };
}

const STORAGE_KEY = 'hh-wms.damages';
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function readStored(): Array<DamageRecord & { slug: string }> {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<DamageRecord & { slug: string }>;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let records: DamageRecord[] = readStored().map(normalizeRecord);

function persist() {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export const DamageService = {
  async list(slug: DamageSlug): Promise<DamageRecord[]> {
    await delay(200);
    const canonical = canonicalSlug(slug);
    return records
      .filter((record) => record.slug === canonical)
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  },

  async getById(id: string): Promise<DamageRecord> {
    await delay(150);
    const record = records.find((item) => item.id === id);
    if (!record) throw new Error('Constat de dommage introuvable');
    return record;
  },

  async create(input: DamageInput): Promise<DamageRecord> {
    await delay(300);
    const now = new Date().toISOString();
    const record: DamageRecord = {
      id: `d-${Date.now()}`,
      slug: canonicalSlug(input.slug),
      damageType: input.damageType,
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
    damageType: DamageType;
    comment?: string;
    photoGrids: PhotoGrid[];
  }): Promise<DamageRecord> {
    await delay(250);
    const index = records.findIndex((item) => item.id === id);
    if (index === -1) throw new Error('Constat de dommage introuvable');
    const next: DamageRecord = {
      ...records[index],
      damageType: input.damageType,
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
    if (!records.some((item) => item.id === id)) throw new Error('Constat de dommage introuvable');
    records = records.filter((item) => item.id !== id);
    persist();
  },
};
