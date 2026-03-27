// AZIRM Design System - Modern Dark Premium Theme
// Inspired by fintech apps with emerald green accent

export const COLORS = {
  // Primary palette
  primary: '#10B981',       // Emerald green
  primaryDark: '#059669',
  primaryLight: '#34D399',
  primaryBg: 'rgba(16, 185, 129, 0.08)',
  primaryBg15: 'rgba(16, 185, 129, 0.15)',

  // Secondary
  secondary: '#6366F1',     // Indigo
  secondaryDark: '#4F46E5',
  secondaryBg: 'rgba(99, 102, 241, 0.08)',

  // Accent
  accent: '#F59E0B',        // Amber
  accentBg: 'rgba(245, 158, 11, 0.08)',

  // Dark backgrounds
  bg: '#0A0E1A',            // Deepest dark
  bgCard: '#111827',        // Card background
  bgSurface: '#1F2937',     // Surface/elevated
  bgGlass: 'rgba(255, 255, 255, 0.04)', // Glass effect
  bgGlass08: 'rgba(255, 255, 255, 0.08)',
  bgGlass12: 'rgba(255, 255, 255, 0.12)',
  bgLight: '#F8FAFC',       // Light mode bg

  // Text
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textDark: '#0F172A',
  textOnPrimary: '#FFFFFF',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',

  // Borders
  border: 'rgba(255, 255, 255, 0.06)',
  borderLight: '#E2E8F0',

  // Gradients
  gradientPrimary: ['#10B981', '#059669'],
  gradientDark: ['#0F172A', '#1E293B'],
  gradientCard: ['#111827', '#1E293B'],
  gradientIndigo: ['#6366F1', '#4F46E5'],
  gradientAmber: ['#F59E0B', '#D97706'],
  gradientDanger: ['#EF4444', '#DC2626'],

  // Map markers
  markerVisited: '#10B981',
  markerRefused: '#EF4444',
  markerAbsent: '#F59E0B',
  markerPending: '#64748B',
  markerNew: '#3B82F6',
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
