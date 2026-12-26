import { Platform } from 'react-native';

const isAndroid = Platform.OS === 'android';

export const Shadows = {
  none: {},

  xs: isAndroid
    ? { elevation: 1 }
    : {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 2,
      },

  sm: isAndroid
    ? { elevation: 2 }
    : {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      },

  md: isAndroid
    ? { elevation: 4 }
    : {
        shadowColor: '#1A237E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },

  lg: isAndroid
    ? { elevation: 8 }
    : {
        shadowColor: '#1A237E',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },

  xl: isAndroid
    ? { elevation: 12 }
    : {
        shadowColor: '#1A237E',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
      },

  card: isAndroid
    ? { elevation: 3 }
    : {
        shadowColor: '#1A237E',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },

  fab: isAndroid
    ? { elevation: 10 }
    : {
        shadowColor: '#1A237E',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
} as const;

export type ShadowKey = keyof typeof Shadows;
