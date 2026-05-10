import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { DeckType } from '../engine/types';

export type GameMode = 'digital' | 'camera' | 'hybrid';
export type AnimationSpeed = 'slow' | 'normal' | 'fast';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Settings {
  deckType: DeckType;
  gameMode: GameMode;
  animationSpeed: AnimationSpeed;
  soundEnabled: boolean;
  musicEnabled: boolean;
  difficulty: Difficulty;
  hintsEnabled: boolean;
}

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (partial: Partial<Settings>) => void;
  resetSettings: () => void;
}

const STORAGE_KEY = 'truco:settings';

const DEFAULT_SETTINGS: Settings = {
  deckType: 'french',
  gameMode: 'digital',
  animationSpeed: 'normal',
  soundEnabled: true,
  musicEnabled: false,
  difficulty: 'medium',
  hintsEnabled: true,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      })
      .catch(() => {});
  }, []);

  const updateSettings = (partial: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS)).catch(() => {});
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
