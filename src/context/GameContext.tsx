import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AIPlayer } from '../ai/aiPlayer';
import { GameEngine } from '../engine/gameEngine';
import {
  Action,
  Card,
  ChallengeResponse,
  DeckType,
  EnvidoType,
  GameState,
} from '../engine/types';
import {
  clearCurrentGame,
  GameRecord,
  saveCurrentGame,
  saveGame,
} from '../services/storage';
import { playSound, setMuted, trucoLevelToSound } from '../services/soundService';
import { useSettings } from './SettingsContext';

interface GameContextValue {
  gameState: GameState | null;
  isPlaying: boolean;
  isAIThinking: boolean;

  startNewGame: (deckType?: DeckType) => void;
  playCard: (cardIndex: number) => void;
  callTruco: () => void;
  callEnvido: (type: EnvidoType) => void;
  respondToChallenge: (response: ChallengeResponse) => void;
  decideElevenHand: (accept: boolean) => void;
  startNextRound: () => void;
  quitGame: () => void;

  getValidActions: () => Action[];
  setDetectedCards: (cards: Card[]) => void;
}

const PLAYER_ID   = 'player';
const OPPONENT_ID = 'opponent';
const HAND_RESULT_PAUSE_MS = 1800;

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isAIThinking, setIsAIThinking] = useState(false);

  useEffect(() => { setMuted(!settings.soundEnabled); }, [settings.soundEnabled]);
  useEffect(() => { aiRef.current.difficulty = settings.difficulty; }, [settings.difficulty]);
  const engineRef = useRef(new GameEngine());
  const aiRef = useRef(new AIPlayer());
  const gameStartTimeRef = useRef<number>(Date.now());
  const trucoCalledRef = useRef(0);
  const envidoCalledRef = useRef(0);

  useEffect(() => {
    if (gameState) saveCurrentGame(gameState);
  }, [gameState]);

  const syncState = useCallback(() => {
    const s = engineRef.current.getGameState();
    console.log(`[sync] phase=${s.phase} turn=${s.currentPlayerId} score=${s.score.player}×${s.score.opponent}`);
    setGameState({ ...s });
  }, []);

  // Forward-ref so advanceHandAfterPause can call triggerAI without circular dep
  const triggerAIRef = useRef<() => Promise<void>>(async () => {});

  const handleGameEnd = useCallback(async (state: GameState) => {
    console.log('[handleGameEnd] winner=', state.winner);
    const duration = Math.round((Date.now() - gameStartTimeRef.current) / 1000);
    const record: GameRecord = {
      id: `${Date.now()}`,
      date: new Date().toISOString(),
      playerScore: state.score.player,
      opponentScore: state.score.opponent,
      winner: state.winner === PLAYER_ID ? 'player' : 'opponent',
      durationSeconds: duration,
      trucosCalled: trucoCalledRef.current,
      envidosCalled: envidoCalledRef.current,
    };
    await saveGame(record);
    await clearCurrentGame();
  }, []);

  // Central dispatcher — called after every state change to decide what happens next
  const dispatch = useCallback(async (label: string) => {
    syncState();
    const state = engineRef.current.getGameState();
    console.log(`[dispatch:${label}] phase=${state.phase} turn=${state.currentPlayerId}`);

    switch (state.phase) {
      case 'GAME_END':
        playSound(state.winner === PLAYER_ID ? 'win' : 'lose');
        await handleGameEnd(state);
        return;

      case 'ROUND_END':
        // GameScreen's useEffect will call startNextRound after 1500ms
        return;

      case 'HAND_END':
        console.log('[dispatch] HAND_END — pausing before next hand');
        await sleep(HAND_RESULT_PAUSE_MS);
        engineRef.current.continueHand();
        await dispatch('continueHand');
        return;

      case 'ELEVEN_HAND_DECISION':
        // Player with 11 pts decides. If it's the opponent → AI decides.
        if (state.score.opponent === 11 && state.score.player < 11) {
          console.log('[dispatch] ELEVEN_HAND — AI decides');
          await triggerAIRef.current();
        }
        // If player has 11 → Alert in GameScreen handles it
        return;

      case 'TRUCO_RESPONSE':
        // AI called truco → player responds (no AI trigger needed)
        if (state.trucoState.calledBy === PLAYER_ID) {
          console.log('[dispatch] TRUCO_RESPONSE — AI responds');
          await triggerAIRef.current();
        }
        return;

      case 'ENVIDO_RESPONSE':
        if (state.envidoState.calledBy === PLAYER_ID) {
          console.log('[dispatch] ENVIDO_RESPONSE — AI responds');
          await triggerAIRef.current();
        }
        return;

      case 'PLAYING':
        if (state.currentPlayerId !== PLAYER_ID) {
          console.log('[dispatch] PLAYING — AI turn');
          await triggerAIRef.current();
        }
        return;

      default:
        console.warn('[dispatch] unhandled phase:', state.phase);
    }
  }, [syncState, handleGameEnd]);

  const triggerAI = useCallback(async () => {
    console.log('[triggerAI] start');
    setIsAIThinking(true);
    try {
      // Snapshot what changed to choose the right sound
      const prev = engineRef.current.getGameState();
      const prevTrucoLevel  = prev.trucoState.level;
      const prevEnvidoLevel = prev.envidoState.level;

      await aiRef.current.makeDecision(engineRef.current);

      const next = engineRef.current.getGameState();
      if (next.trucoState.level !== prevTrucoLevel && next.trucoState.calledBy === OPPONENT_ID) {
        const snd = trucoLevelToSound(next.trucoState.level);
        if (snd) playSound(snd);
      } else if (next.envidoState.level !== prevEnvidoLevel && next.envidoState.calledBy === OPPONENT_ID) {
        const map: Record<string, Parameters<typeof playSound>[0]> = {
          envido: 'envido', real_envido: 'real_envido', falta_envido: 'falta_envido',
        };
        const snd = map[next.envidoState.level];
        if (snd) playSound(snd);
      } else {
        playSound('card_play');
      }

      await dispatch('afterAI');
    } catch (e) {
      console.error('[triggerAI] error:', e);
    } finally {
      setIsAIThinking(false);
      console.log('[triggerAI] done');
    }
  }, [dispatch]);

  useEffect(() => { triggerAIRef.current = triggerAI; }, [triggerAI]);

  // ─── Player actions ──────────────────────────────────────────────────────────

  const startNewGame = useCallback((deckType: DeckType = 'french') => {
    console.log('[startNewGame] deckType=', deckType);
    engineRef.current = new GameEngine(deckType);
    engineRef.current.startNewGame();
    aiRef.current.resetSession();
    gameStartTimeRef.current = Date.now();
    trucoCalledRef.current = 0;
    envidoCalledRef.current = 0;
    dispatch('startNewGame');
  }, [dispatch]);

  const playCard = useCallback((cardIndex: number) => {
    console.log('[playCard] index=', cardIndex);
    try {
      engineRef.current.playCard(PLAYER_ID, cardIndex);
      aiRef.current.recordPlayerAction({ type: 'PLAY_CARD', cardIndex });
      playSound('card_play');
      dispatch('playCard');
    } catch (e) {
      console.error('[playCard] error:', e);
    }
  }, [dispatch]);

  const callTruco = useCallback(() => {
    console.log('[callTruco]');
    try {
      engineRef.current.callTruco(PLAYER_ID);
      aiRef.current.recordPlayerAction({ type: 'CALL_TRUCO' });
      trucoCalledRef.current++;
      const snd = trucoLevelToSound(engineRef.current.getGameState().trucoState.level);
      if (snd) playSound(snd);
      dispatch('callTruco');
    } catch (e) {
      console.error('[callTruco] error:', e);
    }
  }, [dispatch]);

  const callEnvido = useCallback((type: EnvidoType) => {
    console.log('[callEnvido] type=', type);
    try {
      engineRef.current.callEnvido(PLAYER_ID, type);
      const actionType =
        type === 'envido' ? 'CALL_ENVIDO' :
        type === 'real_envido' ? 'CALL_REAL_ENVIDO' : 'CALL_FALTA_ENVIDO';
      aiRef.current.recordPlayerAction({ type: actionType });
      envidoCalledRef.current++;
      const sndMap: Record<EnvidoType, Parameters<typeof playSound>[0]> = {
        envido: 'envido', real_envido: 'real_envido', falta_envido: 'falta_envido',
      };
      playSound(sndMap[type]);
      dispatch('callEnvido');
    } catch (e) {
      console.error('[callEnvido] error:', e);
    }
  }, [dispatch]);

  const respondToChallenge = useCallback((response: ChallengeResponse) => {
    console.log('[respondToChallenge] response=', response);
    try {
      const state = engineRef.current.getGameState();
      const actionType = response === 'accept' ? 'ACCEPT' : response === 'decline' ? 'DECLINE' : 'RAISE';
      aiRef.current.recordPlayerAction({ type: actionType });

      if (state.phase === 'TRUCO_RESPONSE') {
        engineRef.current.respondToTruco(response === 'accept', response === 'raise');
        if (response === 'raise') {
          const snd = trucoLevelToSound(engineRef.current.getGameState().trucoState.level);
          if (snd) playSound(snd);
        }
      } else if (state.phase === 'ENVIDO_RESPONSE') {
        engineRef.current.respondToEnvido(response === 'accept', response === 'raise');
        if (response === 'raise') {
          const lvl = engineRef.current.getGameState().envidoState.level;
          const sndMap: Record<string, Parameters<typeof playSound>[0]> = {
            envido: 'envido', real_envido: 'real_envido', falta_envido: 'falta_envido',
          };
          const snd = sndMap[lvl];
          if (snd) playSound(snd);
        }
      }
      dispatch('respondToChallenge');
    } catch (e) {
      console.error('[respondToChallenge] error:', e);
    }
  }, [dispatch]);

  const decideElevenHand = useCallback((accept: boolean) => {
    console.log('[decideElevenHand] accept=', accept);
    try {
      engineRef.current.decideElevenHand(PLAYER_ID, accept);
      dispatch('decideElevenHand');
    } catch (e) {
      console.error('[decideElevenHand] error:', e);
    }
  }, [dispatch]);

  const startNextRound = useCallback(() => {
    console.log('[startNextRound]');
    try {
      engineRef.current.startNewRound();
      dispatch('startNextRound');
    } catch (e) {
      console.error('[startNextRound] error:', e);
    }
  }, [dispatch]);

  const quitGame = useCallback(async () => {
    await clearCurrentGame();
    setGameState(null);
  }, []);

  const getValidActions = useCallback((): Action[] => {
    try {
      return engineRef.current.getValidActions(PLAYER_ID);
    } catch {
      return [];
    }
  }, []);

  const setDetectedCards = useCallback((cards: Card[]) => {
    const state = engineRef.current.getGameState();
    state.players[0].hand = cards;
    syncState();
  }, [syncState]);

  return (
    <GameContext.Provider
      value={{
        gameState,
        isPlaying: gameState !== null,
        isAIThinking,
        startNewGame,
        playCard,
        callTruco,
        callEnvido,
        respondToChallenge,
        decideElevenHand,
        startNextRound,
        quitGame,
        getValidActions,
        setDetectedCards,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
