import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { AppNavigator } from './src/navigation';
import { AdsManager } from './src/services/adsManager';
import { RecipeManager } from './src/services/recipeManager';

function AppContent() {
  const { isDark } = useTheme();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize AdMob
      await AdsManager.initialize();

      // Preload ads
      await AdsManager.loadInterstitial();
      await AdsManager.loadRewarded();

      // Add sample recipes if this is the first launch
      await RecipeManager.addSampleRecipes();
    } catch (error) {
      console.error('Error initializing app:', error);
    }
  };

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
