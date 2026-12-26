import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { AppDarkTheme, AppLightTheme } from './theme';
import { applyPalette } from './applyTheme';
import { useSettingsStore } from '@/store/settingsStore';

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSettingsStore((s) => s.theme);
  const language = useSettingsStore((s) => s.language);
  const scheme = useColorScheme();
  const resolved = theme === 'system' ? (scheme === 'dark' ? 'dark' : 'light') : theme;

  applyPalette(resolved);

  useEffect(() => {
    applyPalette(resolved);
    if (typeof document !== 'undefined') document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
  }, [resolved, language]);

  return (
    <PaperProvider theme={resolved === 'dark' ? AppDarkTheme : AppLightTheme}>
      <StatusBar style="light" />
      {children}
    </PaperProvider>
  );
}
