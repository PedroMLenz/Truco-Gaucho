import { Card, CardValue, DeckType, Suit } from './types';

const SUITS: Suit[] = ['clubs', 'spades', 'hearts', 'diamonds'];

const FRENCH_VALUES: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', 'J', 'Q', 'K'];
const SPANISH_VALUES: CardValue[] = ['1', '2', '3', '4', '5', '6', '7', '10', '11', '12'];

export function createDeck(deckType: DeckType): Card[] {
  const values = deckType === 'french' ? FRENCH_VALUES : SPANISH_VALUES;
  const cards: Card[] = [];

  for (const suit of SUITS) {
    for (const value of values) {
      cards.push({
        id: `${value}-${suit}`,
        value,
        suit,
        deckType,
      });
    }
  }

  return cards;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealCards(deck: Card[], numPlayers: number, cardsPerPlayer: number): Card[][] {
  const hands: Card[][] = Array.from({ length: numPlayers }, () => []);
  for (let i = 0; i < cardsPerPlayer; i++) {
    for (let p = 0; p < numPlayers; p++) {
      const card = deck[i * numPlayers + p];
      if (card) hands[p].push(card);
    }
  }
  return hands;
}
