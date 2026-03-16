export const Colors = {
  primary: '#4f46e5',
  primaryDark: '#4338ca',
  primaryLight: '#6366f1',
  primaryBg: '#eef2ff',
  primaryBorder: '#e0e7ff',

  secondary: '#059669',
  secondaryDark: '#047857',
  secondaryLight: '#10b981',
  secondaryBg: '#ecfdf5',
  secondaryBorder: '#a7f3d0',

  background: '#f1f5f9',
  backgroundDark: '#e2e8f0',
  surface: '#ffffff',
  surfaceElevated: '#ffffff',

  text: {
    primary: '#1e293b',
    secondary: '#475569',
    tertiary: '#64748b',
    quaternary: '#94a3b8',
    inverse: '#ffffff',
  },

  border: {
    light: '#f1f5f9',
    medium: '#e2e8f0',
    dark: '#cbd5e1',
  },

  status: {
    success: '#059669',
    successBg: '#ecfdf5',
    error: '#dc2626',
    errorBg: '#fef2f2',
    warning: '#f59e0b',
    warningBg: '#fffbeb',
    info: '#3b82f6',
    infoBg: '#eff6ff',
  },

  shadow: {
    light: 'rgba(0, 0, 0, 0.04)',
    medium: 'rgba(0, 0, 0, 0.08)',
    dark: 'rgba(0, 0, 0, 0.12)',
  },

  input: {
    background: '#f8fafc',
    border: '#e2e8f0',
    text: '#1e293b',
    placeholder: '#94a3b8',
    icon: '#64748b',
  },

  tab: {
    active: '#4f46e5',
    inactive: '#94a3b8',
    background: '#ffffff',
    border: '#e2e8f0',
  },

  interviewer: {
    primary: '#059669',
    background: '#064e3b',
    inputBg: '#0f172a',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  xxl: 20,
  xxlg: 24,
  full: 9999,
};

export const FontSize = {
  xs: 12,
  sm: 13,
  md: 14,
  lg: 15,
  xl: 16,
  xxl: 18,
  xxxl: 22,
  title: 24,
  hero: 28,
};

export const FontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
};

export default {
  Colors,
  Spacing,
  BorderRadius,
  FontSize,
  FontWeight,
  Shadow,
};
