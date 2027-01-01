import { useColorScheme } from 'react-native';

const light = {
  dark: false,
  bg: '#F3F5F2',
  card: '#FFFFFF',
  text: '#16211C',
  muted: '#5F6B65',
  line: '#E3E8E3',
  accent: '#14563F',
  onAccent: '#FFFFFF',
  danger: '#BF3030',
};

const dark: Theme = {
  dark: true,
  bg: '#0F1412',
  card: '#1B2220',
  text: '#EEF3F0',
  muted: '#9CA9A2',
  line: '#2C3532',
  accent: '#7FD1AE',
  onAccent: '#0B2A1E',
  danger: '#FF8078',
};

export type Theme = typeof light;

export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
