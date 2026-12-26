import { create } from 'zustand';

type SettingsStore = {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'fr';
  pushNotifications: boolean;
  emailNotifications: boolean;
  setTheme: (theme: SettingsStore['theme']) => void;
  setLanguage: (lang: SettingsStore['language']) => void;
  togglePushNotifications: () => void;
  toggleEmailNotifications: () => void;
};

export const useSettingsStore = create<SettingsStore>((set) => ({
  theme: 'system',
  language: 'en',
  pushNotifications: true,
  emailNotifications: true,
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
  togglePushNotifications: () =>
    set((state) => ({ pushNotifications: !state.pushNotifications })),
  toggleEmailNotifications: () =>
    set((state) => ({ emailNotifications: !state.emailNotifications })),
}));
