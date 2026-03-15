export const theme = {
  colors: {
    // Primary palette - Modern dental blue/violet
    primary: '#6C63FF',
    primaryLight: '#8B83FF',
    primaryDark: '#4F46E5',
    primaryGlow: 'rgba(108, 99, 255, 0.15)',

    // Accent
    accent: '#00D4AA',
    accentLight: '#33DDBB',
    accentDark: '#00B894',

    // Background - dark mode
    background: '#0F172A',
    surface: '#1E293B',
    surfaceLight: '#334155',
    card: '#1E293B',
    cardElevated: '#253449',

    // Text
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    textInverse: '#0F172A',

    // Status colors
    success: '#10B981',
    successLight: 'rgba(16, 185, 129, 0.15)',
    warning: '#F59E0B',
    warningLight: 'rgba(245, 158, 11, 0.15)',
    error: '#EF4444',
    errorLight: 'rgba(239, 68, 68, 0.15)',
    info: '#3B82F6',
    infoLight: 'rgba(59, 130, 246, 0.15)',

    // Borders
    border: '#334155',
    borderLight: '#475569',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.6)',

    // White
    white: '#FFFFFF',
    black: '#000000',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 999,
  },
  fontSize: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 28,
    xxxl: 34,
  },
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#6C63FF',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 8,
    },
  },
};

export type Theme = typeof theme;
