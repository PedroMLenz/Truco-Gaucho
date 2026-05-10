import { GameState, Card } from '../engine/types';
import { getCardStrength } from '../engine/rules';
import { HandEvaluation, getBestCard, getWeakestCard, getSmallestWinningCard } from './handEvaluator';
import { shouldBluff, shouldBluffEnvido } from './bluffEngine';
import { PlayerPattern } from './patternLearning';
import { Difficulty } from '../context/SettingsContext';

export type TrucoResponse  = 'accept' | 'decline' | 'raise';
export type EnvidoResponse = 'accept' | 'decline' | 'raise';

export interface AIDecision {
  action: 'play_card' | 'call_truco' | 'call_envido' | 'accept' | 'decline' | 'raise';
  cardIndex?: number;
  confidence: number;
}

// ─── Truco ────────────────────────────────────────────────────────────────────

export function shouldCallTruco(
  evaluation: HandEvaluation,
  gameState: GameState,
  pattern: PlayerPattern,
  difficulty: Difficulty = 'medium'
): boolean {
  if (difficulty === 'easy') return false;

  if (shouldBluff(gameState, evaluation, difficulty)) return true;

  const strengthThreshold = difficulty === 'hard' ? 55 : 70;
  if (evaluation.strength > strengthThreshold) return true;

  const minStrength = difficulty === 'hard' ? 35 : 40;
  const foldThreshold = difficulty === 'hard' ? 0.25 : 0.40;
  if (evaluation.strength > minStrength && pattern.foldRate > foldThreshold) return true;

  return false;
}

export function respondToTruco(
  evaluation: HandEvaluation,
  gameState: GameState,
  currentTrucoLevel: GameState['trucoState']['level'],
  difficulty: Difficulty = 'medium'
): TrucoResponse {
  const { score } = gameState;

  if (difficulty === 'easy') {
    if (evaluation.strength > 75) return 'accept';
    return 'decline';
  }

  const raiseThreshold  = difficulty === 'hard' ? 68  : 80;
  const acceptThreshold = difficulty === 'hard' ? 52  : 65;
  const lateThreshold   = difficulty === 'hard' ? 35  : 45;
  const desperThreshold = difficulty === 'hard' ? 25  : 30;

  if (evaluation.strength > raiseThreshold && currentTrucoLevel !== 'vale_seis') return 'raise';
  if (evaluation.strength > acceptThreshold) return 'accept';
  if (score.opponent - score.player >= 8 && evaluation.strength > desperThreshold) return 'accept';
  if (score.opponent >= 10 && evaluation.strength > lateThreshold) return 'accept';
  if (evaluation.strength > lateThreshold) return 'accept';

  return 'decline';
}

// ─── Envido ───────────────────────────────────────────────────────────────────

export function shouldCallEnvido(
  evaluation: HandEvaluation,
  gameState: GameState,
  difficulty: Difficulty = 'medium'
): boolean {
  if (difficulty === 'easy') return evaluation.envidoValue >= 33;

  if (shouldBluffEnvido(gameState, evaluation, difficulty)) return true;

  const threshold = difficulty === 'hard' ? 24 : 27;
  return evaluation.envidoValue >= threshold;
}

export function respondToEnvido(
  evaluation: HandEvaluation,
  gameState: GameState,
  difficulty: Difficulty = 'medium'
): EnvidoResponse {
  if (difficulty === 'easy') {
    if (evaluation.envidoValue >= 30) return 'accept';
    return 'decline';
  }

  const raiseThreshold  = difficulty === 'hard' ? 28  : 999; // médio nunca levanta envido
  const acceptThreshold = difficulty === 'hard' ? 21  : 25;

  if (evaluation.envidoValue >= raiseThreshold) return 'raise';
  if (evaluation.envidoValue >= acceptThreshold) return 'accept';
  if (evaluation.envidoValue >= 22 && gameState.score.opponent - gameState.score.player >= 5) return 'accept';

  return 'decline';
}

// ─── Seleção de carta ─────────────────────────────────────────────────────────

export function chooseCard(
  hand: Card[],
  gameState: GameState,
  evaluation: HandEvaluation
): number {
  const round = gameState.currentRound;
  const handIndex = round.currentHandIndex;
  const currentHand = round.hands[handIndex];
  const opponentPlay = currentHand.plays.find(p => p.playerId !== 'opponent');

  if (opponentPlay) {
    const opStr = getCardStrength(opponentPlay.card);
    const winIdx = getSmallestWinningCard(hand, opStr);
    if (winIdx !== null) return winIdx;
    return getWeakestCard(hand);
  }

  if (handIndex === 0) return chooseOpeningCard(hand, evaluation);
  if (handIndex === 2) return getBestCard(hand);
  return getWeakestCard(hand);
}

function chooseOpeningCard(hand: Card[], evaluation: HandEvaluation): number {
  if (evaluation.manilhaCount >= 2) {
    let bestIdx = -1, bestStr = -1;
    for (let i = 0; i < hand.length; i++) {
      const s = getCardStrength(hand[i]);
      if (!(evaluation.hasManilha && s >= 11) && s > bestStr) {
        bestStr = s; bestIdx = i;
      }
    }
    if (bestIdx >= 0) return bestIdx;
  }
  return getWeakestCard(hand);
}

// ─── Delay de "pensamento" ────────────────────────────────────────────────────

export function getThinkingDelayMs(confidence: number, difficulty: Difficulty = 'medium'): number {
  if (difficulty === 'easy') {
    // Mais lento e mecânico — parece iniciante
    if (confidence > 0.8) return randomInt(900, 2000);
    if (confidence > 0.5) return randomInt(2000, 3500);
    return randomInt(3500, 5500);
  }
  if (difficulty === 'hard') {
    // Rápido e confiante
    if (confidence > 0.8) return randomInt(300, 800);
    if (confidence > 0.5) return randomInt(700, 1600);
    return randomInt(1400, 2500);
  }
  // medium (comportamento atual)
  if (confidence > 0.8) return randomInt(500, 1200);
  if (confidence > 0.5) return randomInt(1500, 2800);
  return randomInt(2500, 4200);
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
