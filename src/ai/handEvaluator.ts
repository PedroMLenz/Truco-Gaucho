import { Card } from '../engine/types';
import { calculateEnvido, getCardStrength, isManilha } from '../engine/rules';

export interface HandEvaluation {
  strength: number;        // 0-100
  hasManilha: boolean;
  manilhaCount: number;
  highCards: Card[];       // strength >= 8
  envidoValue: number;
  winProbability: number;  // 0-1
}

const HIGH_CARD_THRESHOLD = 8; // A, 2, 3

export function evaluateHand(cards: Card[]): HandEvaluation {
  const manilhas = cards.filter(isManilha);
  const highCards = cards.filter(c => !isManilha(c) && getCardStrength(c) >= HIGH_CARD_THRESHOLD);
  const envidoValue = calculateEnvido(cards);

  const strength = calculateStrength(cards, manilhas, highCards);
  const winProbability = strengthToWinProbability(strength);

  return {
    strength,
    hasManilha: manilhas.length > 0,
    manilhaCount: manilhas.length,
    highCards,
    envidoValue,
    winProbability,
  };
}

function calculateStrength(cards: Card[], manilhas: Card[], highCards: Card[]): number {
  let score = 0;

  // Manilhas are worth a lot
  for (const m of manilhas) {
    const s = getCardStrength(m);
    if (s === 14) score += 40;      // Zap
    else if (s === 13) score += 30; // Escopeta
    else if (s === 12) score += 22; // Escopão
    else score += 18;               // Pica-fumo
  }

  // Non-manilha high cards
  for (const c of highCards) {
    const s = getCardStrength(c);
    if (s === 10) score += 14;  // 3
    else if (s === 9) score += 10;  // 2
    else score += 6;                // A
  }

  // Remaining cards add small value
  const otherCards = cards.filter(c => !isManilha(c) && getCardStrength(c) < HIGH_CARD_THRESHOLD);
  for (const c of otherCards) {
    score += getCardStrength(c) * 0.5;
  }

  return Math.min(100, Math.round(score));
}

function strengthToWinProbability(strength: number): number {
  // Sigmoid-like mapping: 0→0.05, 50→0.50, 100→0.95
  return 0.05 + 0.9 * (strength / 100);
}

export function evaluateRemainingHand(cards: Card[]): HandEvaluation {
  return evaluateHand(cards);
}

export function getBestCard(cards: Card[]): number {
  let bestIdx = 0;
  let bestStrength = -1;
  for (let i = 0; i < cards.length; i++) {
    const s = getCardStrength(cards[i]);
    if (s > bestStrength) {
      bestStrength = s;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function getWeakestCard(cards: Card[]): number {
  let weakIdx = 0;
  let weakStrength = Infinity;
  for (let i = 0; i < cards.length; i++) {
    const s = getCardStrength(cards[i]);
    if (s < weakStrength) {
      weakStrength = s;
      weakIdx = i;
    }
  }
  return weakIdx;
}

export function getSmallestWinningCard(cards: Card[], opponentStrength: number): number | null {
  let bestIdx: number | null = null;
  let bestStrength = Infinity;
  for (let i = 0; i < cards.length; i++) {
    const s = getCardStrength(cards[i]);
    if (s > opponentStrength && s < bestStrength) {
      bestStrength = s;
      bestIdx = i;
    }
  }
  return bestIdx;
}
