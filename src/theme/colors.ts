// HH WMS Color System — Material Design 3
export const Colors = {
  // Primary — Deep Indigo
  primary: '#1A237E',
  primaryContainer: '#3949AB',
  primaryLight: '#5C6BC0',
  primarySurface: '#E8EAF6',
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#E8EAF6',

  // Secondary — Amber / Gold
  secondary: '#E65100',
  secondaryContainer: '#FF8F00',
  secondaryLight: '#FFB300',
  secondarySurface: '#FFF8E1',
  onSecondary: '#FFFFFF',
  onSecondaryContainer: '#FFF3E0',

  // Tertiary — Teal accent
  tertiary: '#00695C',
  tertiaryContainer: '#00897B',
  tertiaryLight: '#4DB6AC',
  tertiarySurface: '#E0F2F1',
  onTertiary: '#FFFFFF',

  // Semantic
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

  // Neutral Surface
  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F3F9',
  surfaceElevated: '#FFFFFF',
  onBackground: '#1C1B1F',
  onSurface: '#1C1B1F',
  onSurfaceVariant: '#49454F',

  // Outline
  outline: '#CAC4D0',
  outlineVariant: '#E6E0E9',
  divider: '#EEEEEE',

  // Text
  textPrimary: '#1C1B1F',
  textSecondary: '#49454F',
  textTertiary: '#79747E',
  textDisabled: '#B0B0B0',
  textInverse: '#FFFFFF',
  textLink: '#3949AB',

  // Status chips
  statusActive: '#2E7D32',
  statusPending: '#E65100',
  statusInactive: '#757575',
  statusCompleted: '#1565C0',
  statusCancelled: '#C62828',

  // Gradients (used as array pairs)
  gradientPrimary: ['#1A237E', '#3949AB'] as [string, string],
  gradientSecondary: ['#E65100', '#FF8F00'] as [string, string],
  gradientSuccess: ['#1B5E20', '#2E7D32'] as [string, string],
  gradientDark: ['#0D0D2B', '#1A237E'] as [string, string],
  gradientCard: ['#3949AB', '#5C6BC0'] as [string, string],

  // Overlay
  overlay: 'rgba(0,0,0,0.5)',
  overlayLight: 'rgba(0,0,0,0.15)',
  scrim: 'rgba(0,0,0,0.32)',

  // Specific UI elements
  tabBarBackground: '#FFFFFF',
  tabBarActive: '#1A237E',
  tabBarInactive: '#79747E',
  headerBackground: '#1A237E',
  drawerBackground: '#FFFFFF',
  cardBorder: 'rgba(26,35,126,0.08)',

  // Transparent
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof Colors;
