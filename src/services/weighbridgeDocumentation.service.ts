import type { PhotoGrid, StoredPdf, WeighbridgeDossier, WeighbridgePdfKind } from '@/types/weighbridgeDocumentation.types';
import { INITIAL_PHOTO_GRID_COUNT, presentPhotoGrids } from '@/utils/photoGrids';
import { confirmDossierSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import { canonicalOperationSlug } from '@/utils/operationSlug';

function moduleSlug(slug: string) {
  return canonicalOperationSlug(slug) ?? slug;
}

type Library = { imported: StoredPdf[]; generated: StoredPdf[] };

const dossiers = new Map<string, WeighbridgeDossier>();
const libraries = new Map<string, Library>();
const selections = new Map<string, string[]>();
const indexCounters = new Map<string, number>();

let revision = 0;
const listeners = new Set<() => void>();

function emit() {
  revision += 1;
  listeners.forEach((listener) => listener());
}

function key(slug: string, truckId: string) {
  return `${moduleSlug(slug)}:${truckId}`;
}

function read(slug: string, truckId: string): WeighbridgeDossier {
  const id = key(slug, truckId);
  const existing = dossiers.get(id);
  if (existing) return existing;
  const created: WeighbridgeDossier = { truckId, slug: moduleSlug(slug), photoGrids: [] };
  dossiers.set(id, created);
  return created;
}

function libraryFor(slug: string): Library {
  slug = moduleSlug(slug);
  const existing = libraries.get(slug);
  if (existing) return existing;
  const created: Library = { imported: [], generated: [] };
  libraries.set(slug, created);
  return created;
}

function copyBytes(bytes: Uint8Array) {
  return new Uint8Array(bytes);
}

export function subscribeWeighbridgeDocs(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getWeighbridgeDocsRevision() {
  return revision;
}

export const WeighbridgeDocumentationService = {
  get(slug: string, truckId: string) {
    return read(slug, truckId);
  },

  isConfirmed(slug: string, truckId: string) {
    return Boolean(dossiers.get(key(slug, truckId))?.confirmedAt);
  },

  saveGrids(slug: string, truckId: string, photoGrids: PhotoGrid[]) {
    const next = { ...read(slug, truckId), photoGrids };
    dossiers.set(key(slug, truckId), next);
    emit();
    return next;
  },

  saveComment(slug: string, truckId: string, comment: string) {
    const next = { ...read(slug, truckId), comment };
    dossiers.set(key(slug, truckId), next);
    emit();
    return next;
  },

  confirm(slug: string, truckId: string, minimumGrids = INITIAL_PHOTO_GRID_COUNT) {
    const current = read(slug, truckId);
    if (current.confirmedAt) return { ok: true as const, dossier: current };
    const photoGrids = presentPhotoGrids(current.photoGrids, minimumGrids);
    const parsed = validateForm(confirmDossierSchema, {
      grids: photoGrids.map((grid) => ({ title: grid.title, photoUri: grid.photo?.uri ?? '' })),
    });
    if (!parsed.success) return { ok: false as const, message: parsed.message };
    const next: WeighbridgeDossier = {
      ...current,
      photoGrids,
      confirmedAt: new Date().toISOString(),
    };
    dossiers.set(key(slug, truckId), next);
    emit();
    return { ok: true as const, dossier: next };
  },

  selectedIds(slug: string) {
    return selections.get(moduleSlug(slug)) ?? [];
  },

  select(slug: string, truckIds: string[]) {
    const keySlug = moduleSlug(slug);
    const current = selections.get(keySlug) ?? [];
    const next = [...current];
    truckIds.forEach((id) => {
      if (!next.includes(id)) next.push(id);
    });
    selections.set(keySlug, next);
    emit();
  },

  deselect(slug: string, truckIds: string[]) {
    const keySlug = moduleSlug(slug);
    const drop = new Set(truckIds);
    selections.set(keySlug, (selections.get(keySlug) ?? []).filter((id) => !drop.has(id)));
    emit();
  },

  toggleSelected(slug: string, truckId: string) {
    const current = selections.get(slug) ?? [];
    if (current.includes(truckId)) this.deselect(slug, [truckId]);
    else this.select(slug, [truckId]);
  },

  peekIndex(slug: string) {
    return (indexCounters.get(moduleSlug(slug)) ?? 0) + 1;
  },

  allocateIndex(slug: string) {
    const keySlug = moduleSlug(slug);
    const next = (indexCounters.get(keySlug) ?? 0) + 1;
    indexCounters.set(keySlug, next);
    return next;
  },

  listPdfs(slug: string, kind: WeighbridgePdfKind) {
    const library = libraryFor(slug);
    library[kind] = library[kind].map((file) => (
      file.indexNumber ? file : { ...file, indexNumber: this.allocateIndex(slug) }
    ));
    return [...library[kind]];
  },

  addPdf(slug: string, kind: WeighbridgePdfKind, input: { name: string; bytes: Uint8Array; indexNumber?: number; uploadedAt?: string; comment?: string }) {
    const library = libraryFor(slug);
    const file: StoredPdf = {
      id: `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: input.name,
      uploadedAt: input.uploadedAt ?? new Date().toISOString(),
      kind,
      indexNumber: input.indexNumber ?? this.allocateIndex(slug),
      bytes: copyBytes(input.bytes),
      comment: input.comment,
    };
    library[kind] = [...library[kind], file];
    emit();
    return file;
  },

  pdfBytes(slug: string, id: string) {
    const library = libraryFor(slug);
    const file = [...library.imported, ...library.generated].find((item) => item.id === id);
    return file ? copyBytes(file.bytes) : null;
  },
};
