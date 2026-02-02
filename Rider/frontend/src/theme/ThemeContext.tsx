import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, highContrastLightColors, highContrastDarkColors, Colors, ColorTheme } from './colors';
import { useHighContrast } from './accessibility';

interface ThemeContextType {
  theme: ColorTheme;
  colors: Colors;
  isDark: boolean;
  isHighContrast: boolean;
  toggleTheme: () => void;
  setTheme: (theme: ColorTheme | 'auto') => void;
  themePreference: ColorTheme | 'auto';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@rider_app_theme';

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemTheme = useColorScheme();
  const [themePreference, setThemePreference] = useState<ColorTheme | 'auto'>('auto');
  const [currentTheme, setCurrentTheme] = useState<ColorTheme>(
    systemTheme === 'dark' ? 'dark' : 'light'
  );
  const isHighContrast = useHighContrast();

  // Load theme preference from storage
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Update theme based on system preference when set to auto
  useEffect(() => {
    if (themePreference === 'auto' && systemTheme) {
      setCurrentTheme(systemTheme === 'dark' ? 'dark' : 'light');
    }
  }, [systemTheme, themePreference]);

  const loadThemePreference = async () => {
    try {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (stored) {
        const preference = stored as ColorTheme | 'auto';
        setThemePreference(preference);
        
        if (preference !== 'auto') {
          setCurrentTheme(preference);
        }
      }
    } catch (error) {
      console.error('Failed to load theme preference:', error);
    }
  };

  const saveThemePreference = async (preference: ColorTheme | 'auto') => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  };

  const toggleTheme = () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setCurrentTheme(newTheme);
    setThemePreference(newTheme);
    saveThemePreference(newTheme);
  };

  const setTheme = (theme: ColorTheme | 'auto') => {
    setThemePreference(theme);
    saveThemePreference(theme);

    if (theme !== 'auto') {
      setCurrentTheme(theme);
    } else if (systemTheme) {
      setCurrentTheme(systemTheme === 'dark' ? 'dark' : 'light');
    }
  };

  // Apply high contrast colors if enabled
  const baseColors = currentTheme === 'dark' ? darkColors : lightColors;
  const colors = isHighContrast
    ? (currentTheme === 'dark' ? highContrastDarkColors : highContrastLightColors)
    : baseColors;

  const value: ThemeContextType = {
    theme: currentTheme,
    colors,
    isDark: currentTheme === 'dark',
    isHighContrast,
    toggleTheme,
    setTheme,
    themePreference,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

