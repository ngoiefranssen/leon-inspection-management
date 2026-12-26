import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';
import type { SamplingInput, SamplingRecord, SamplingSlug, SamplingType } from '@/types/sampling.types';
import { canonicalOperationSlug } from '@/utils/operationSlug';

function canonicalSlug(slug: string): SamplingSlug {
  return (canonicalOperationSlug(slug) ?? slug) as SamplingSlug;
}

function inferSamplingType(record: { slug?: string; samplingType?: string }): SamplingType {
  if (record.samplingType === 'packaging' || record.samplingType === 'mnn') return record.samplingType;
  const slug = record.slug ?? '';
  if (slug.includes('packaging') || slug.includes('packing')) return 'packaging';
  return 'mnn';
}

function normalizeRecord(record: SamplingRecord & { slug: string }): SamplingRecord {
  return {
    ...record,
    slug: canonicalSlug(record.slug),
    sampleNumber: record.sampleNumber ?? '',
    samplingType: inferSamplingType(record),
    boatName: record.boatName ?? '',
    totalWeight: Number(record.totalWeight) || 0,
    comment: record.comment ?? '',
  };
}

const STORAGE_KEY = 'hh-wms.samplings';
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function readStored(): Array<SamplingRecord & { slug: string }> {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<SamplingRecord & { slug: string }>;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const storedRecords = readStored();
let records: SamplingRecord[] = storedRecords.map(normalizeRecord);
if (storedRecords.some((record, index) => JSON.stringify(record) !== JSON.stringify(records[index]))) persist();

function persist() {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export const SamplingService = {
  async list(slug: SamplingSlug): Promise<SamplingRecord[]> {
    await delay(250);
    const canonical = canonicalSlug(slug);
    return records
      .filter((record) => record.slug === canonical)
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  },

  async getById(id: string): Promise<SamplingRecord> {
    await delay(200);
    const record = records.find((item) => item.id === id);
    if (!record) throw new Error('Échantillon introuvable');
    return record;
  },

  async create(input: SamplingInput): Promise<SamplingRecord> {
    await delay(400);
    const now = new Date().toISOString();
    const record: SamplingRecord = {
      id: `s-${Date.now()}`,
      slug: canonicalSlug(input.slug),
      sampleNumber: input.sampleNumber ?? '',
      samplingType: input.samplingType,
      boatName: input.boatName,
      totalWeight: input.totalWeight,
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
    sampleNumber?: string;
    samplingType: SamplingType;
    boatName: string;
    totalWeight: number;
    comment?: string;
    photoGrids: PhotoGrid[];
  }): Promise<SamplingRecord> {
    await delay(300);
    const index = records.findIndex((item) => item.id === id);
    if (index === -1) throw new Error('Échantillon introuvable');
    const next: SamplingRecord = {
      ...records[index],
      sampleNumber: input.sampleNumber ?? records[index].sampleNumber,
      samplingType: input.samplingType,
      boatName: input.boatName,
      totalWeight: input.totalWeight,
      comment: input.comment ?? '',
      photoGrids: input.photoGrids,
      updatedAt: new Date().toISOString(),
    };
    records[index] = next;
    persist();
    return next;
  },

  async delete(id: string): Promise<void> {
    await delay(250);
    if (!records.some((item) => item.id === id)) throw new Error('Échantillon introuvable');
    records = records.filter((item) => item.id !== id);
    persist();
  },
};
