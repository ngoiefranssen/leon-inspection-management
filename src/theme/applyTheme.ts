import { Platform } from 'react-native';
import { Colors, paletteFor, type ThemeMode } from './colors';
import { flattenPalette } from './cssVariables';

export { cssVariableBlock, flattenPalette } from './cssVariables';

export function applyPalette(mode: ThemeMode) {
  const palette = paletteFor(mode);
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const root = document.documentElement;
    Object.entries(flattenPalette(palette)).forEach(([key, value]) => {
      root.style.setProperty(`--hh-${key}`, value);
    });
    root.style.colorScheme = mode;
    root.dataset.theme = mode;
    if (document.body) document.body.style.backgroundColor = palette.background;
    return;
  }
  Object.assign(Colors, palette);
}
