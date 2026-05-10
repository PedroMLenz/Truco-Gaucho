export type Suit = 'clubs' | 'spades' | 'hearts' | 'diamonds';
export type DeckType = 'french' | 'spanish';

export type FrenchValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | 'J' | 'Q' | 'K';
export type SpanishValue = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '10' | '11' | '12';
export type CardValue = FrenchValue | SpanishValue;

export interface Card {
  id: string;
  value: CardValue;
  suit: Suit;
  deckType: DeckType;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  isHuman: boolean;
}

export interface Play {
  playerId: string;
  card: Card;
  handIndex: number;
}

export interface Hand {
  plays: Play[];
  winner: string | null; // playerId or 'tie'
}

export interface Round {
  number: number;
  hands: Hand[];
  currentHandIndex: number;
  dealerId: string;
}

export interface Score {
  player: number;
  opponent: number;
}

export type TrucoLevel = 'none' | 'truco' | 'retruco' | 'vale_quatro' | 'vale_seis';

export interface TrucoState {
  level: TrucoLevel;
  calledBy: string | null;
  pendingResponse: boolean;
  accepted: boolean;
}

export type EnvidoLevel = 'none' | 'envido' | 'real_envido' | 'falta_envido';

export interface EnvidoState {
  level: EnvidoLevel;
  calledBy: string | null;
  pendingResponse: boolean;
  accepted: boolean;
  playerValue: number;
  opponentValue: number;
}

export type GamePhase =
  | 'DEALING'
  | 'ENVIDO_PHASE'
  | 'PLAYING'
  | 'TRUCO_RESPONSE'
  | 'ENVIDO_RESPONSE'
  | 'ELEVEN_HAND_DECISION'
  | 'HAND_END'   // pause to show hand result before advancing
  | 'ROUND_END'
  | 'GAME_END';

export interface GameState {
  players: [Player, Player]; // [human, ai]
  deck: Card[];
  currentRound: Round;
  score: Score;
  trucoState: TrucoState;
  envidoState: EnvidoState;
  phase: GamePhase;
  currentPlayerId: string;
  winner: string | null;
}

export type ActionType =
  | 'PLAY_CARD'
  | 'CALL_TRUCO'
  | 'CALL_RETRUCO'
  | 'CALL_VALE_QUATRO'
  | 'CALL_VALE_SEIS'
  | 'CALL_ENVIDO'
  | 'CALL_REAL_ENVIDO'
  | 'CALL_FALTA_ENVIDO'
  | 'ACCEPT'
  | 'DECLINE'
  | 'RAISE';

export interface Action {
  type: ActionType;
  cardIndex?: number;
}

export type EnvidoType = 'envido' | 'real_envido' | 'falta_envido';
export type ChallengeResponse = 'accept' | 'decline' | 'raise';

export type RoundResult = {
  winner: string | null;
  points: number;
};
