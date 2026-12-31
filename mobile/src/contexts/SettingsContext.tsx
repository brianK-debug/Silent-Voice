import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import Tts from 'react-native-tts';

export interface Settings {
  language: string;
  isDarkMode: boolean;
  isTtsEnabled: boolean;
  confidenceThreshold: number;
  modelQuality: 'low' | 'medium' | 'high';
  autoSave: boolean;
  notifications: boolean;
}

const defaultSettings: Settings = {
  language: 'en-US',
  isDarkMode: false,
  isTtsEnabled: true,
  confidenceThreshold: 0.7,
  modelQuality: 'medium',
  autoSave: true,
  notifications: true,
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => Promise<void>;
  resetSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [settings, setSettings] = useState<Settings>({
    ...defaultSettings,
    isDarkMode: systemColorScheme === 'dark',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('appSettings');
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
        
        // Update TTS language
        if (parsedSettings.language) {
          await Tts.setDefaultLanguage(parsedSettings.language);
        }
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const updateSettings = async (newSettings: Partial<Settings>) => {
    try {
      const updatedSettings = { ...settings, ...newSettings };
      await AsyncStorage.setItem('appSettings', JSON.stringify(updatedSettings));
      setSettings(updatedSettings);

      // Handle specific setting updates
      if (newSettings.language) {
        await Tts.setDefaultLanguage(newSettings.language);
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  };

  const resetSettings = async () => {
    try {
      const resetSettings = {
        ...defaultSettings,
        isDarkMode: systemColorScheme === 'dark',
      };
      await AsyncStorage.setItem('appSettings', JSON.stringify(resetSettings));
      setSettings(resetSettings);
      await Tts.setDefaultLanguage(resetSettings.language);
    } catch (error) {
      console.error('Failed to reset settings:', error);
      throw error;
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export default SettingsContext; 