import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { lightColors } from './palettes';

export const AppLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: lightColors.primary,
    primaryContainer: lightColors.primarySurface,
    secondary: lightColors.secondary,
    secondaryContainer: lightColors.secondarySurface,
    tertiary: lightColors.tertiary,
    tertiaryContainer: lightColors.tertiarySurface,
    surface: lightColors.surface,
    surfaceVariant: lightColors.surfaceVariant,
    background: lightColors.background,
    error: lightColors.error,
    errorContainer: lightColors.errorSurface,
    onPrimary: lightColors.onPrimary,
    onSecondary: lightColors.onSecondary,
    onSurface: lightColors.onSurface,
    onSurfaceVariant: lightColors.onSurfaceVariant,
    onBackground: lightColors.onBackground,
    outline: lightColors.outline,
    outlineVariant: lightColors.outlineVariant,
    elevation: {
      level0: 'transparent',
      level1: lightColors.surfaceVariant,
      level2: lightColors.surface,
      level3: lightColors.surface,
      level4: lightColors.surface,
      level5: lightColors.surface,
    },
  },
  roundness: 3, // Maps to ~12px with MD3 factor
} as const;

export const AppDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#8C9EFF',
    primaryContainer: '#3949AB',
    secondary: '#FFB300',
    secondaryContainer: '#FF8F00',
    surface: '#1C1B2E',
    surfaceVariant: '#2A2940',
    background: '#12111F',
    error: '#C62828',
    onPrimary: '#10122B',
    onSurface: '#F4F1FA',
    onSurfaceVariant: '#C8C4D4',
    onBackground: '#F4F1FA',
    outline: '#6E6A80',
  },
  roundness: 3,
} as const;

export type AppTheme = typeof AppLightTheme;
