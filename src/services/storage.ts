import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState } from '../engine/types';

const KEYS = {
  HISTORY: 'truco:history',
  STATS: 'truco:stats',
  SETTINGS: 'truco:settings',
  CURRENT_GAME: 'truco:current_game',
} as const;

const MAX_HISTORY = 50;

export interface GameRecord {
  id: string;
  date: string;
  playerScore: number;
  opponentScore: number;
  winner: 'player' | 'opponent';
  durationSeconds: number;
  trucosCalled: number;
  envidosCalled: number;
}

export interface Statistics {
  totalGames: number;
  wins: number;
  losses: number;
  winRate: number;
  longestWinStreak: number;
  currentStreak: number;
  averageGameDuration: number;
  trucoAcceptRate: number;
  envidoAcceptRate: number;
}

export interface GameHistory {
  games: GameRecord[];
  stats: Statistics;
}

const DEFAULT_STATS: Statistics = {
  totalGames: 0,
  wins: 0,
  losses: 0,
  winRate: 0,
  longestWinStreak: 0,
  currentStreak: 0,
  averageGameDuration: 0,
  trucoAcceptRate: 0,
  envidoAcceptRate: 0,
};

async function get<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function set(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage failure must not crash the game
  }
}

export async function saveGame(record: GameRecord): Promise<void> {
  const history = await getHistory();

  history.games.unshift(record);
  if (history.games.length > MAX_HISTORY) {
    history.games = history.games.slice(0, MAX_HISTORY);
  }

  history.stats = recalculateStats(history.games);

  await set(KEYS.HISTORY, history);
}

export async function getHistory(): Promise<GameHistory> {
  return get<GameHistory>(KEYS.HISTORY, { games: [], stats: { ...DEFAULT_STATS } });
}

export async function getStats(): Promise<Statistics> {
  const history = await getHistory();
  return history.stats;
}

export async function clearHistory(): Promise<void> {
  await set(KEYS.HISTORY, { games: [], stats: { ...DEFAULT_STATS } });
}

export async function saveCurrentGame(state: GameState): Promise<void> {
  await set(KEYS.CURRENT_GAME, state);
}

export async function getCurrentGame(): Promise<GameState | null> {
  return get<GameState | null>(KEYS.CURRENT_GAME, null);
}

export async function clearCurrentGame(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.CURRENT_GAME);
  } catch {}
}

function recalculateStats(games: GameRecord[]): Statistics {
  if (games.length === 0) return { ...DEFAULT_STATS };

  const wins = games.filter(g => g.winner === 'player').length;
  const losses = games.length - wins;

  let longestStreak = 0;
  let currentStreak = 0;

  for (const g of [...games].reverse()) {
    if (g.winner === 'player') {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  // currentStreak = streak from most recent
  let streak = 0;
  for (const g of games) {
    if (g.winner === 'player') streak++;
    else break;
  }

  const avgDuration =
    games.reduce((sum, g) => sum + g.durationSeconds, 0) / games.length;

  const trucoGames = games.filter(g => g.trucosCalled > 0);
  const envidoGames = games.filter(g => g.envidosCalled > 0);

  return {
    totalGames: games.length,
    wins,
    losses,
    winRate: wins / games.length,
    longestWinStreak: longestStreak,
    currentStreak: streak,
    averageGameDuration: Math.round(avgDuration),
    trucoAcceptRate: trucoGames.length > 0 ? wins / trucoGames.length : 0,
    envidoAcceptRate: envidoGames.length > 0 ? wins / envidoGames.length : 0,
  };
}
