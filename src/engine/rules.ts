import { Card, DeckType, EnvidoLevel, GameState, Play, TrucoLevel } from './types';

// Manilha strength order (highest to lowest)
// Zap (4♣), Escopeta (7♠), Escopão (A♠ / 1♠), Pica-Fumo (7♦)
const MANILHA_STRENGTH: Record<string, number> = {
  'clubs-4': 14,   // Zap
  'clubs-1': 14,   // Zap (spanish)
  'spades-7': 13,  // Escopeta/Espadilha
  'spades-A': 12,  // Escopão
  'spades-1': 12,  // Escopão (spanish)
  'diamonds-7': 11, // Pica-Fumo
};

// Non-manilha card strength by value
const VALUE_STRENGTH: Record<string, number> = {
  '3': 10,
  '2': 9,
  'A': 8, '1': 8,
  'K': 7, '12': 7,
  'J': 6, '11': 6,
  'Q': 5, '10': 5,
  '7': 4,
  '6': 3,
  '5': 2,
  '4': 1,
};

export function isManilha(card: Card): boolean {
  const key = `${card.suit}-${card.value}`;
  return key in MANILHA_STRENGTH;
}

export function getCardStrength(card: Card): number {
  const key = `${card.suit}-${card.value}`;
  if (isManilha(card)) return MANILHA_STRENGTH[key];
  return VALUE_STRENGTH[card.value] ?? 0;
}

export function compareCards(a: Card, b: Card): number {
  return getCardStrength(a) - getCardStrength(b);
}

export function calculateHandWinner(plays: Play[]): string | null {
  if (plays.length === 0) return null;
  let best = plays[0];
  let tie = false;

  for (let i = 1; i < plays.length; i++) {
    const diff = compareCards(plays[i].card, best.card);
    if (diff > 0) {
      best = plays[i];
      tie = false;
    } else if (diff === 0) {
      tie = true;
    }
  }

  return tie ? null : best.playerId;
}

export function calculateEnvido(cards: Card[]): number {
  const bySuit: Record<string, number[]> = {};

  for (const card of cards) {
    if (!bySuit[card.suit]) bySuit[card.suit] = [];
    const numVal = getEnvidoNumericValue(card);
    bySuit[card.suit].push(numVal);
  }

  let best = 0;
  for (const suit of Object.keys(bySuit)) {
    const vals = bySuit[suit].sort((a, b) => b - a);
    const score = vals.length >= 2 ? vals[0] + vals[1] + 20 : vals[0];
    if (score > best) best = score;
  }

  return best;
}

function getEnvidoNumericValue(card: Card): number {
  const faceCards = ['J', 'Q', 'K', '10', '11', '12'];
  if (faceCards.includes(card.value)) return 0;
  return parseInt(card.value === 'A' ? '1' : card.value, 10);
}

export function getTrucoPoints(level: TrucoLevel): number {
  const points: Record<TrucoLevel, number> = {
    none: 1,
    truco: 3,
    retruco: 6,
    vale_quatro: 9,
    vale_seis: 12,
  };
  return points[level];
}

export function getPreviousTrucoPoints(level: TrucoLevel): number {
  const prev: Record<TrucoLevel, number> = {
    none: 0,
    truco: 1,
    retruco: 3,
    vale_quatro: 6,
    vale_seis: 9,
  };
  return prev[level];
}

export function canCallTruco(gameState: GameState, playerId: string): boolean {
  const { phase, trucoState, currentRound } = gameState;
  if (phase !== 'PLAYING') return false;
  if (trucoState.pendingResponse) return false;
  if (trucoState.level === 'vale_seis') return false;
  // Can only raise if you received the last truco call
  if (trucoState.level !== 'none' && trucoState.calledBy === playerId) return false;
  return true;
}

export function canCallEnvido(gameState: GameState): boolean {
  const { phase, envidoState, currentRound } = gameState;
  if (phase !== 'PLAYING' && phase !== 'ENVIDO_PHASE') return false;
  if (envidoState.level !== 'none') return false;
  // Envido only before first card of round is played
  const firstHand = currentRound.hands[0];
  return firstHand.plays.length === 0;
}

export function getNextTrucoLevel(current: TrucoLevel): TrucoLevel | null {
  const sequence: TrucoLevel[] = ['none', 'truco', 'retruco', 'vale_quatro', 'vale_seis'];
  const idx = sequence.indexOf(current);
  return idx < sequence.length - 1 ? sequence[idx + 1] : null;
}

export function getNextEnvidoLevel(current: EnvidoLevel): EnvidoLevel | null {
  const sequence: EnvidoLevel[] = ['none', 'envido', 'real_envido', 'falta_envido'];
  const idx = sequence.indexOf(current);
  return idx < sequence.length - 1 ? sequence[idx + 1] : null;
}

export function calculateFaltaEnvidoPoints(opponentScore: number): number {
  return 12 - opponentScore;
}

export function isRoundOver(hands: { winner: string | null; plays: Play[] }[]): boolean {
  const results = hands.map(h => h.winner);
  const completed = results.filter(w => w !== undefined);

  if (completed.length < 2) return false;

  // One player won 2 hands
  const wins: Record<string, number> = {};
  for (const w of completed) {
    if (w) {
      wins[w] = (wins[w] ?? 0) + 1;
      if (wins[w] >= 2) return true;
    }
  }

  // All 3 hands played
  return completed.length === 3;
}

export function determineRoundWinner(
  hands: { winner: string | null }[],
  playerIds: [string, string]
): string | null {
  const wins: Record<string, number> = {};
  let firstWinner: string | null = null;

  for (const hand of hands) {
    if (hand.winner) {
      if (!firstWinner) firstWinner = hand.winner;
      wins[hand.winner] = (wins[hand.winner] ?? 0) + 1;
    }
  }

  for (const pid of playerIds) {
    if ((wins[pid] ?? 0) >= 2) return pid;
  }

  // All ties → first hand winner wins (gaúcho rule)
  if (Object.keys(wins).length === 0) return null;
  return firstWinner;
}
