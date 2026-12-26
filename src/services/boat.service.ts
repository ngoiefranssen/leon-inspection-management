import type { BoatInput, BoatRecord, BoatSlug, BoatStatus } from '@/types/boat.types';
import { canonicalOperationSlug } from '@/utils/operationSlug';

function canonicalSlug(slug: string): BoatSlug {
  return (canonicalOperationSlug(slug) ?? slug) as BoatSlug;
}

function normalizeStatus(status?: string): BoatStatus {
  return status === 'validated' ? 'validated' : 'in_process';
}

function normalizeRecord(record: BoatRecord & { slug: string }): BoatRecord {
  return {
    ...record,
    slug: canonicalSlug(record.slug),
    bp: record.bp ?? '',
    status: normalizeStatus(record.status),
    comment: record.comment ?? '',
  };
}

const STORAGE_KEY = 'hh-wms.boats';
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function readStored(): Array<BoatRecord & { slug: string }> {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<BoatRecord & { slug: string }>;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let records: BoatRecord[] = readStored().map(normalizeRecord);

function persist() {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export const BoatService = {
  async list(slug: BoatSlug): Promise<BoatRecord[]> {
    await delay(200);
    const canonical = canonicalSlug(slug);
    return records
      .filter((record) => record.slug === canonical)
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  },

  async getById(id: string): Promise<BoatRecord> {
    await delay(150);
    const record = records.find((item) => item.id === id);
    if (!record) throw new Error('Dossier bateau introuvable');
    return record;
  },

  async create(input: BoatInput): Promise<BoatRecord> {
    await delay(300);
    const now = new Date().toISOString();
    const record: BoatRecord = {
      id: `b-${Date.now()}`,
      slug: canonicalSlug(input.slug),
      bp: input.bp.trim(),
      status: input.status,
      comment: input.comment ?? '',
      registeredAt: input.registeredAt ?? now,
      createdAt: now,
      updatedAt: now,
    };
    records = [record, ...records];
    persist();
    return record;
  },

  async update(id: string, input: {
    bp: string;
    status: BoatStatus;
    comment?: string;
  }): Promise<BoatRecord> {
    await delay(250);
    const index = records.findIndex((item) => item.id === id);
    if (index === -1) throw new Error('Dossier bateau introuvable');
    const next: BoatRecord = {
      ...records[index],
      bp: input.bp.trim(),
      status: input.status,
      comment: input.comment ?? '',
      updatedAt: new Date().toISOString(),
    };
    records[index] = next;
    persist();
    return next;
  },

  async delete(id: string): Promise<void> {
    await delay(200);
    if (!records.some((item) => item.id === id)) throw new Error('Dossier bateau introuvable');
    records = records.filter((item) => item.id !== id);
    persist();
  },
};
