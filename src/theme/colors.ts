export const darkColors = {
  background: '#0B0F14',
  backgroundOffset: '#111827',
  card: '#0F172A',
  border: '#1F2937',
  text: '#E5E7EB',
  textSecondary: '#9CA3AF',
  success: '#22C55E',
  danger: '#EF4444',
  skeleton: '#1F2937',
  star: '#FBBF24',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
} as const;

export const lightColors = {
  background: '#F8FAFC',
  backgroundOffset: '#EEF2F7',
  card: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textSecondary: '#475569',
  success: '#16A34A',
  danger: '#DC2626',
  skeleton: '#E2E8F0',
  star: '#D97706',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
} as const;

export type ThemeColors = {
  [K in keyof typeof darkColors]: string;
};
