import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';

export const INITIAL_PHOTO_GRID_COUNT = 4;

export function createPhotoGrid(position: number, removable: boolean): PhotoGrid {
  return {
    id: `grid-${position}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: `Grille ${position}`,
    removable,
  };
}

export function appendPhotoGrids(grids: PhotoGrid[], count: number): PhotoGrid[] {
  const next = [...grids];
  for (let index = 0; index < count; index += 1) {
    next.push(createPhotoGrid(next.length + 1, true));
  }
  return next;
}

/** Pads up to the module default. Stored grids stay as they are, including any added later. */
export function presentPhotoGrids(grids?: PhotoGrid[], minimum = INITIAL_PHOTO_GRID_COUNT): PhotoGrid[] {
  const current = grids ? [...grids] : [];
  if (current.length >= minimum) return current;
  const next = [...current];
  while (next.length < minimum) {
    next.push(createPhotoGrid(next.length + 1, false));
  }
  return next;
}
