import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { Colors } from './colors';

export const AppLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.primary,
    primaryContainer: Colors.primarySurface,
    secondary: Colors.secondary,
    secondaryContainer: Colors.secondarySurface,
    tertiary: Colors.tertiary,
    tertiaryContainer: Colors.tertiarySurface,
    surface: Colors.surface,
    surfaceVariant: Colors.surfaceVariant,
    background: Colors.background,
    error: Colors.error,
    errorContainer: Colors.errorSurface,
    onPrimary: Colors.onPrimary,
    onSecondary: Colors.onSecondary,
    onSurface: Colors.onSurface,
    onSurfaceVariant: Colors.onSurfaceVariant,
    onBackground: Colors.onBackground,
    outline: Colors.outline,
    outlineVariant: Colors.outlineVariant,
    elevation: {
      level0: 'transparent',
      level1: Colors.surfaceVariant,
      level2: Colors.surface,
      level3: Colors.surface,
      level4: Colors.surface,
      level5: Colors.surface,
    },
  },
  roundness: 3, // Maps to ~12px with MD3 factor
} as const;

export const AppDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.primaryLight,
    primaryContainer: Colors.primaryContainer,
    secondary: Colors.secondaryLight,
    secondaryContainer: Colors.secondaryContainer,
    surface: '#1C1B2E',
    surfaceVariant: '#2A2940',
    background: '#12111F',
    error: Colors.error,
    onPrimary: Colors.onPrimary,
    onSurface: '#E6E1E5',
    onSurfaceVariant: '#CAC4D0',
    onBackground: '#E6E1E5',
    outline: '#938F99',
  },
  roundness: 3,
} as const;

export type AppTheme = typeof AppLightTheme;
