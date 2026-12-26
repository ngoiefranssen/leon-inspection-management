import { Platform } from 'react-native';
import { darkColors, lightColors, type AppColors } from './palettes';

export { darkColors, lightColors };
export type { AppColors, ThemeMode } from './palettes';

const GRADIENT_KEYS = [
  'gradientPrimary',
  'gradientSecondary',
  'gradientSuccess',
  'gradientDark',
  'gradientCard',
] as const;

function cssColors(): AppColors {
  const next = { ...lightColors } as AppColors;
  (Object.keys(lightColors) as (keyof AppColors)[]).forEach((key) => {
    if ((GRADIENT_KEYS as readonly string[]).includes(key)) {
      next[key] = [`var(--hh-${key}Start)`, `var(--hh-${key}End)`] as [string, string];
      return;
    }
    next[key] = `var(--hh-${key})` as never;
  });
  return next;
}

export const Colors: AppColors = Platform.OS === 'web'
  ? cssColors()
  : { ...lightColors };

export type ColorKey = keyof AppColors;

export function paletteFor(mode: 'light' | 'dark'): AppColors {
  return mode === 'dark' ? darkColors : lightColors;
}
