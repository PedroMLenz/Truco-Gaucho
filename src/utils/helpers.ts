import { Card, Suit } from '../engine/types';

const SUIT_SYMBOLS: Record<Suit, string> = {
  clubs: '♣',
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
};

const RED_SUITS: Suit[] = ['hearts', 'diamonds'];

export function getSuitSymbol(suit: Suit): string {
  return SUIT_SYMBOLS[suit];
}

export function isRedSuit(suit: Suit): boolean {
  return RED_SUITS.includes(suit);
}

export function formatCardLabel(card: Card): string {
  return `${card.value}${getSuitSymbol(card.suit)}`;
}

export function formatScore(score: number): string {
  return score.toString().padStart(2, '0');
}

export function generateGameId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
