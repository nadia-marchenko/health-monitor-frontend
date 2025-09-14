export const colors = {
  primary: '#320E3B',
  primaryDark: '#1A0720',
  secondary: '#36453B',
  accent: '#AEDCC0',
  background: '#fffbf9',
  muted: '#B79FAD',
  typography: '#06070E',
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
} as const;

export type ColorKey = keyof typeof colors;
