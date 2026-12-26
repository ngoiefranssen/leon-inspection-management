export const Radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,

  // Semantic
  button: 12,
  card: 16,
  chip: 8,
  input: 12,
  modal: 24,
  fab: 16,
  avatar: 9999,
  badge: 9999,
  bottomSheet: 24,
} as const;

export type RadiusKey = keyof typeof Radius;
