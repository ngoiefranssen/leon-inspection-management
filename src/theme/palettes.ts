export const lightColors = {
  primary: '#1A237E',
  primaryContainer: '#3949AB',
  primaryLight: '#5C6BC0',
  primarySurface: '#E8EAF6',
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#E8EAF6',

  secondary: '#E65100',
  secondaryContainer: '#FF8F00',
  secondaryLight: '#FFB300',
  secondarySurface: '#FFF8E1',
  onSecondary: '#FFFFFF',
  onSecondaryContainer: '#FFF3E0',

  tertiary: '#00695C',
  tertiaryContainer: '#00897B',
  tertiaryLight: '#4DB6AC',
  tertiarySurface: '#E0F2F1',
  onTertiary: '#FFFFFF',

  success: '#2E7D32',
  successContainer: '#43A047',
  successSurface: '#E8F5E9',
  onSuccess: '#FFFFFF',

  warning: '#E65100',
  warningContainer: '#EF6C00',
  warningSurface: '#FFF3E0',
  onWarning: '#FFFFFF',

  error: '#C62828',
  errorContainer: '#D32F2F',
  errorSurface: '#FFEBEE',
  onError: '#FFFFFF',

  info: '#0277BD',
  infoContainer: '#0288D1',
  infoSurface: '#E3F2FD',
  onInfo: '#FFFFFF',

  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F3F9',
  surfaceElevated: '#FFFFFF',
  onBackground: '#1C1B1F',
  onSurface: '#1C1B1F',
  onSurfaceVariant: '#49454F',

  outline: '#CAC4D0',
  outlineVariant: '#E6E0E9',
  divider: '#EEEEEE',

  textPrimary: '#1C1B1F',
  textSecondary: '#49454F',
  textTertiary: '#79747E',
  textDisabled: '#B0B0B0',
  textInverse: '#FFFFFF',
  textLink: '#3949AB',

  statusActive: '#2E7D32',
  statusPending: '#E65100',
  statusInactive: '#757575',
  statusCompleted: '#1565C0',
  statusCancelled: '#C62828',

  gradientPrimary: ['#1A237E', '#3949AB'] as [string, string],
  gradientSecondary: ['#E65100', '#FF8F00'] as [string, string],
  gradientSuccess: ['#1B5E20', '#2E7D32'] as [string, string],
  gradientDark: ['#0D0D2B', '#1A237E'] as [string, string],
  gradientCard: ['#3949AB', '#5C6BC0'] as [string, string],

  overlay: 'rgba(0,0,0,0.5)',
  overlayLight: 'rgba(0,0,0,0.15)',
  scrim: 'rgba(0,0,0,0.32)',

  tabBarBackground: '#FFFFFF',
  tabBarActive: '#1A237E',
  tabBarInactive: '#79747E',
  headerBackground: '#1A237E',
  drawerBackground: '#FFFFFF',
  cardBorder: 'rgba(26,35,126,0.08)',

  transparent: 'transparent',
};

export const darkColors: typeof lightColors = {
  ...lightColors,
  primary: '#8C9EFF',
  primaryContainer: '#3949AB',
  primaryLight: '#C5CAE9',
  primarySurface: '#252448',
  onPrimary: '#10122B',
  onPrimaryContainer: '#E8EAF6',

  secondarySurface: '#3A2A12',
  onSecondaryContainer: '#FFE0B2',
  tertiarySurface: '#16332F',

  successSurface: '#1B3320',
  warningSurface: '#3A2A12',
  errorSurface: '#3A1C1C',
  infoSurface: '#163044',

  background: '#12111F',
  surface: '#1C1B2E',
  surfaceVariant: '#2A2940',
  surfaceElevated: '#242338',
  onBackground: '#F4F1FA',
  onSurface: '#F4F1FA',
  onSurfaceVariant: '#C8C4D4',

  outline: '#6E6A80',
  outlineVariant: '#3A3850',
  divider: '#2E2C42',

  textPrimary: '#F4F1FA',
  textSecondary: '#C8C4D4',
  textTertiary: '#9A96A8',
  textDisabled: '#6E6A80',
  textInverse: '#FFFFFF',
  textLink: '#C5CAE9',

  tabBarBackground: '#1C1B2E',
  tabBarActive: '#C5CAE9',
  tabBarInactive: '#9A96A8',
  headerBackground: '#12111F',
  drawerBackground: '#1C1B2E',
  cardBorder: 'rgba(255,255,255,0.08)',
};

export type AppColors = typeof lightColors;
export type ThemeMode = 'light' | 'dark';
