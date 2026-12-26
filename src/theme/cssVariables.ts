import type { AppColors } from './palettes';

export function flattenPalette(palette: AppColors): Record<string, string> {
  const flat: Record<string, string> = {};
  (Object.keys(palette) as (keyof AppColors)[]).forEach((key) => {
    const value = palette[key];
    if (Array.isArray(value)) {
      flat[`${key}Start`] = value[0];
      flat[`${key}End`] = value[1];
      return;
    }
    flat[key] = value;
  });
  return flat;
}

export function cssVariableBlock(palette: AppColors): string {
  return Object.entries(flattenPalette(palette))
    .map(([key, value]) => `--hh-${key}:${value};`)
    .join('');
}
