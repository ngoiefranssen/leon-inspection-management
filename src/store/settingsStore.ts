import { create } from 'zustand';

const STORAGE_KEY = 'hh-wms.settings';

export type ThemePreference = 'light' | 'dark' | 'system';
export type LanguagePreference = 'en' | 'fr' | 'zh' | 'sw' | 'pt';

const LANGUAGES: LanguagePreference[] = ['en', 'fr', 'zh', 'sw', 'pt'];

type SettingsState = {
  theme: ThemePreference;
  language: LanguagePreference;
  pushNotifications: boolean;
  emailNotifications: boolean;
};

type SettingsStore = SettingsState & {
  setTheme: (theme: ThemePreference) => void;
  setLanguage: (language: LanguagePreference) => void;
  setPushNotifications: (enabled: boolean) => void;
  setEmailNotifications: (enabled: boolean) => void;
  togglePushNotifications: () => void;
  toggleEmailNotifications: () => void;
};

const defaults: SettingsState = {
  theme: 'system',
  language: 'en',
  pushNotifications: true,
  emailNotifications: true,
};

function loadSettings(): SettingsState {
  if (typeof localStorage === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SettingsState>;
    return {
      theme: parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system' ? parsed.theme : defaults.theme,
      language: LANGUAGES.includes(parsed.language as LanguagePreference) ? parsed.language as LanguagePreference : defaults.language,
      pushNotifications: typeof parsed.pushNotifications === 'boolean' ? parsed.pushNotifications : defaults.pushNotifications,
      emailNotifications: typeof parsed.emailNotifications === 'boolean' ? parsed.emailNotifications : defaults.emailNotifications,
    };
  } catch {
    return defaults;
  }
}

function saveSettings(state: SettingsState) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    theme: state.theme,
    language: state.language,
    pushNotifications: state.pushNotifications,
    emailNotifications: state.emailNotifications,
  }));
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...loadSettings(),
  setTheme: (theme) => {
    set({ theme });
    saveSettings(get());
  },
  setLanguage: (language) => {
    set({ language });
    saveSettings(get());
  },
  setPushNotifications: (pushNotifications) => {
    set({ pushNotifications });
    saveSettings(get());
  },
  setEmailNotifications: (emailNotifications) => {
    set({ emailNotifications });
    saveSettings(get());
  },
  togglePushNotifications: () => {
    set((state) => ({ pushNotifications: !state.pushNotifications }));
    saveSettings(get());
  },
  toggleEmailNotifications: () => {
    set((state) => ({ emailNotifications: !state.emailNotifications }));
    saveSettings(get());
  },
}));
