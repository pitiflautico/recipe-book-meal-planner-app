import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme, Theme } from '../utils/theme';
import { StorageService, STORAGE_KEYS } from '../services/storage';
import { AppSettings } from '../types';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark' | 'auto') => void;
  themeMode: 'light' | 'dark' | 'auto';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<'light' | 'dark' | 'auto'>('auto');
  const [theme, setTheme] = useState<Theme>(systemColorScheme === 'dark' ? darkTheme : lightTheme);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    updateTheme();
  }, [themeMode, systemColorScheme]);

  const loadSettings = async () => {
    const settings = await StorageService.getData<AppSettings>(STORAGE_KEYS.SETTINGS);
    if (settings?.theme) {
      setThemeModeState(settings.theme);
    }
  };

  const updateTheme = () => {
    if (themeMode === 'auto') {
      setTheme(systemColorScheme === 'dark' ? darkTheme : lightTheme);
    } else {
      setTheme(themeMode === 'dark' ? darkTheme : lightTheme);
    }
  };

  const toggleTheme = async () => {
    const newMode = theme === lightTheme ? 'dark' : 'light';
    setThemeModeState(newMode);
    await saveThemeMode(newMode);
  };

  const setThemeMode = async (mode: 'light' | 'dark' | 'auto') => {
    setThemeModeState(mode);
    await saveThemeMode(mode);
  };

  const saveThemeMode = async (mode: 'light' | 'dark' | 'auto') => {
    const settings = await StorageService.getData<AppSettings>(STORAGE_KEYS.SETTINGS) || {
      theme: 'auto',
      adConsent: true,
      customCategories: [],
    };
    settings.theme = mode;
    await StorageService.saveData(STORAGE_KEYS.SETTINGS, settings);
  };

  const isDark = theme === darkTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setThemeMode, themeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
