import { createContext, useContext } from 'react';
import { useColorScheme } from './use-color-scheme';
import { Theme } from '../constants/theme';

type ThemeContextType = {
  theme: Theme;
  isDark: boolean;
  toggleTheme?: () => void;
};

export const ThemeContext = createContext<ThemeContextType>({
  theme: {} as Theme,
  isDark: false,
});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};