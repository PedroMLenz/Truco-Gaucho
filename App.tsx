import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameProvider } from './src/context/GameContext';
import { useSettings, SettingsProvider } from './src/context/SettingsContext';
import { GameScreen } from './src/screens/GameScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import {
  initSounds,
  startMusic,
  stopMusic,
  pauseMusic,
  resumeMusic,
} from './src/services/soundService';

type Screen = 'home' | 'game' | 'history' | 'settings';

// Controla SFX init + música + pausa em background
// Precisa ficar DENTRO de SettingsProvider para acessar useSettings
function AppInit({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const appState = useRef<AppStateStatus>(AppState.currentState);

  // Inicializa SFX uma vez
  useEffect(() => { initSounds(); }, []);

  // Liga/desliga música com setting
  useEffect(() => {
    if (settings.musicEnabled) {
      startMusic();
    } else {
      stopMusic();
    }
  }, [settings.musicEnabled]);

  // Pausa música quando app vai para background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (appState.current === 'active' && next !== 'active') {
        pauseMusic();
      } else if (appState.current !== 'active' && next === 'active') {
        resumeMusic();
      }
      appState.current = next;
    });
    return () => sub.remove();
  }, []);

  return <>{children}</>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const nav = (s: Screen) => setScreen(s);

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <GameProvider>
          <AppInit>
            <StatusBar style="light" />
            {screen === 'home' && (
              <HomeScreen onNavigate={nav} />
            )}
            {screen === 'game' && (
              <GameScreen onNavigate={s => nav(s === 'history' ? 'history' : 'home')} />
            )}
            {screen === 'history' && (
              <HistoryScreen onBack={() => nav('home')} />
            )}
            {screen === 'settings' && (
              <SettingsScreen onBack={() => nav('home')} />
            )}
          </AppInit>
        </GameProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
