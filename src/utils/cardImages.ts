import { Card } from '../engine/types';

// Suit name mapping: our internal → Spanish image filename suffix
const SUIT_TO_SPANISH: Record<string, string> = {
  clubs:    'bastos',
  hearts:   'copas',
  spades:   'espadas',
  diamonds: 'oros',
};

// Static requires — Metro bundler requires all paths to be literal at compile time
const SPANISH_IMAGES: Record<string, any> = {
  // Bastos (clubs)
  '1-clubs':   require('../../img/01-bastos.png'),
  '2-clubs':   require('../../img/02-bastos.png'),
  '3-clubs':   require('../../img/03-bastos.png'),
  '4-clubs':   require('../../img/04-bastos.png'),
  '5-clubs':   require('../../img/05-bastos.png'),
  '6-clubs':   require('../../img/06-bastos.png'),
  '7-clubs':   require('../../img/07-bastos.png'),
  '10-clubs':  require('../../img/10-bastos.png'),
  '11-clubs':  require('../../img/11-bastos.png'),
  '12-clubs':  require('../../img/12-bastos.png'),
  // Copas (hearts)
  '1-hearts':  require('../../img/01-copas.png'),
  '2-hearts':  require('../../img/02-copas.png'),
  '3-hearts':  require('../../img/03-copas.png'),
  '4-hearts':  require('../../img/04-copas.png'),
  '5-hearts':  require('../../img/05-copas.png'),
  '6-hearts':  require('../../img/06-copas.png'),
  '7-hearts':  require('../../img/07-copas.png'),
  '10-hearts': require('../../img/10-copas.png'),
  '11-hearts': require('../../img/11-copas.png'),
  '12-hearts': require('../../img/12-copas.png'),
  // Espadas (spades)
  '1-spades':  require('../../img/01-espadas.png'),
  '2-spades':  require('../../img/02-espadas.png'),
  '3-spades':  require('../../img/03-espadas.png'),
  '4-spades':  require('../../img/04-espadas.png'),
  '5-spades':  require('../../img/05-espadas.png'),
  '6-spades':  require('../../img/06-espadas.png'),
  '7-spades':  require('../../img/07-espadas.png'),
  '10-spades': require('../../img/10-espadas.png'),
  '11-spades': require('../../img/11-espadas.png'),
  '12-spades': require('../../img/12-espadas.png'),
  // Oros (diamonds)
  '1-diamonds':  require('../../img/01-oros.png'),
  '2-diamonds':  require('../../img/02-oros.png'),
  '3-diamonds':  require('../../img/03-oros.png'),
  '4-diamonds':  require('../../img/04-oros.png'),
  '5-diamonds':  require('../../img/05-oros.png'),
  '6-diamonds':  require('../../img/06-oros.png'),
  '7-diamonds':  require('../../img/07-oros.png'),
  '10-diamonds': require('../../img/10-oros.png'),
  '11-diamonds': require('../../img/11-oros.png'),
  '12-diamonds': require('../../img/12-oros.png'),
};

export const CARD_BACK = require('../../img/reverso.png');

export function getSpanishCardImage(card: Card): any | null {
  if (card.deckType !== 'spanish') return null;
  const key = `${card.value}-${card.suit}`;
  return SPANISH_IMAGES[key] ?? null;
}

export function hasSpanishImage(card: Card): boolean {
  return getSpanishCardImage(card) !== null;
}
