
// Nova design system: warm white and yellow, ink-black accents.

export const COLORS = {
  // Core palette
  ink: '#262626',
  yellow: '#F9D54A',
  butter: '#FBEFB8',
  white: '#FFFFFF',
  line: '#E3DFD3',
  bgTop: '#E4E5E8',
  bgBottom: '#F4E9C1',
  textFaint: '#B5B2A8',

  // Primary palette (kept names, used across screens)
  primary: '#262626',
  primaryDark: '#000000',
  primaryLight: '#4A4A4A',
  primaryBg: 'rgba(249, 213, 74, 0.18)',
  primaryBg15: 'rgba(249, 213, 74, 0.32)',

  secondary: '#F9D54A',
  secondaryDark: '#E8C030',
  secondaryBg: 'rgba(249, 213, 74, 0.15)',

  accent: '#F9D54A',
  accentBg: 'rgba(249, 213, 74, 0.15)',

  // Backgrounds
  bg: '#EEECE5',
  bgCard: '#FFFFFF',
  bgSurface: '#F7F5EF',
  bgGlass: 'rgba(255, 255, 255, 0.7)',
  bgGlass08: 'rgba(255, 255, 255, 0.8)',
  bgGlass12: 'rgba(255, 255, 255, 0.9)',
  bgLight: '#F7F5EF',

  // Text
  textPrimary: '#262626',
  textSecondary: '#6E6E6E',
  textMuted: '#6E6E6E',
  textDark: '#262626',
  textOnPrimary: '#FFFFFF',

  // Status
  success: '#3F8F5A',
  warning: '#D9A400',
  danger: '#D64545',
  info: '#262626',

  // Borders
  border: '#E3DFD3',
  borderLight: '#E3DFD3',

  // Gradients
  gradientPrimary: ['#262626', '#3A3A3A'],
  gradientDark: ['#262626', '#3A3A3A'],
  gradientCard: ['#FFFFFF', '#F7F5EF'],
  gradientIndigo: ['#F9D54A', '#F3C93A'],
  gradientAmber: ['#F9D54A', '#E8C030'],
  gradientDanger: ['#D64545', '#B83838'],

  // Map markers
  markerVisited: '#F9D54A',
  markerRefused: '#D64545',
  markerAbsent: '#8A8578',
  markerPending: '#262626',
  markerNew: '#4A90D9',
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  glow: (color = COLORS.primary) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  }),
};

export const RADIUS = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  full: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const FONTS = {
  h1: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 20, fontWeight: '700' },
  h4: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  bodyBold: { fontSize: 15, fontWeight: '600' },
  caption: { fontSize: 13, fontWeight: '500' },
  small: { fontSize: 11, fontWeight: '500' },
  tiny: { fontSize: 10, fontWeight: '600' },
};
