import { createDeck, dealCards, shuffleDeck } from './deck';
import {
  canCallEnvido,
  canCallTruco,
  calculateEnvido,
  calculateFaltaEnvidoPoints,
  calculateHandWinner,
  determineRoundWinner,
  getNextEnvidoLevel,
  getNextTrucoLevel,
  getPreviousTrucoPoints,
  getTrucoPoints,
  isRoundOver,
} from './rules';
import {
  Action,
  Card,
  ChallengeResponse,
  DeckType,
  EnvidoState,
  EnvidoType,
  GamePhase,
  GameState,
  Hand,
  Player,
  Round,
  TrucoLevel,
} from './types';

const PLAYER_ID = 'player';
const OPPONENT_ID = 'opponent';
const WINNING_SCORE = 12;
const CARDS_PER_PLAYER = 3;

function makeEmptyHand(): Hand {
  return { plays: [], winner: null };
}

function makeInitialRound(dealerId: string, roundNumber: number): Round {
  return {
    number: roundNumber,
    hands: [makeEmptyHand()],
    currentHandIndex: 0,
    dealerId,
  };
}

export class GameEngine {
  private state: GameState | null = null;
  private deckType: DeckType;

  constructor(deckType: DeckType = 'french') {
    this.deckType = deckType;
  }

  startNewGame(): void {
    const player: Player = { id: PLAYER_ID, name: 'Jogador', hand: [], isHuman: true };
    const opponent: Player = { id: OPPONENT_ID, name: 'IA', hand: [], isHuman: false };

    this.state = {
      players: [player, opponent],
      deck: [],
      currentRound: makeInitialRound(PLAYER_ID, 1),
      score: { player: 0, opponent: 0 },
      trucoState: { level: 'none', calledBy: null, pendingResponse: false, accepted: false },
      envidoState: {
        level: 'none',
        calledBy: null,
        pendingResponse: false,
        accepted: false,
        playerValue: 0,
        opponentValue: 0,
      },
      phase: 'DEALING',
      currentPlayerId: PLAYER_ID,
      winner: null,
    };

    this.dealNewRound();
  }

  private dealNewRound(): void {
    if (!this.state) return;

    const deck = shuffleDeck(createDeck(this.deckType));
    const [playerHand, opponentHand] = dealCards(deck, 2, CARDS_PER_PLAYER);

    this.state.players[0].hand = playerHand;
    this.state.players[1].hand = opponentHand;
    this.state.deck = deck.slice(CARDS_PER_PLAYER * 2);

    // Calculate envido values
    this.state.envidoState.playerValue = calculateEnvido(playerHand);
    this.state.envidoState.opponentValue = calculateEnvido(opponentHand);

    this.state.phase = 'PLAYING';
    this.state.trucoState = { level: 'none', calledBy: null, pendingResponse: false, accepted: false };
    this.state.envidoState = {
      ...this.state.envidoState,
      level: 'none',
      calledBy: null,
      pendingResponse: false,
      accepted: false,
    };

    // Check mão de 11
    if (this.state.score.player === 11 || this.state.score.opponent === 11) {
      this.state.phase = 'ELEVEN_HAND_DECISION';
    }
  }

  startNewRound(): void {
    if (!this.state) return;

    const roundNumber = this.state.currentRound.number + 1;
    const nextDealer = this.state.currentRound.dealerId === PLAYER_ID ? OPPONENT_ID : PLAYER_ID;
    this.state.currentRound = makeInitialRound(nextDealer, roundNumber);
    // First to play is opposite of dealer
    this.state.currentPlayerId = nextDealer === PLAYER_ID ? OPPONENT_ID : PLAYER_ID;

    this.dealNewRound();
  }

  playCard(playerId: string, cardIndex: number): void {
    const state = this.requireState();
    if (state.phase !== 'PLAYING') throw new Error('Cannot play card in current phase');
    if (state.currentPlayerId !== playerId) throw new Error('Not your turn');
    if (state.trucoState.pendingResponse) throw new Error('Must respond to truco first');
    if (state.envidoState.pendingResponse) throw new Error('Must respond to envido first');

    const player = this.getPlayer(playerId);
    if (cardIndex < 0 || cardIndex >= player.hand.length) throw new Error('Invalid card index');

    const card = player.hand[cardIndex];
    player.hand.splice(cardIndex, 1);

    const currentHand = state.currentRound.hands[state.currentRound.currentHandIndex];
    currentHand.plays.push({ playerId, card, handIndex: cardIndex });

    if (currentHand.plays.length === 2) {
      this.resolveHand();
    } else {
      // Switch turns
      state.currentPlayerId = playerId === PLAYER_ID ? OPPONENT_ID : PLAYER_ID;
    }
  }

  private resolveHand(): void {
    const state = this.requireState();
    const round = state.currentRound;
    const currentHand = round.hands[round.currentHandIndex];

    currentHand.winner = calculateHandWinner(currentHand.plays);

    if (isRoundOver(round.hands as { winner: string | null; plays: any[] }[])) {
      this.resolveRound();
      return;
    }

    // Pause so UI can show both cards + winner before clearing the table
    state.phase = 'HAND_END';
  }

  continueHand(): void {
    const state = this.requireState();
    if (state.phase !== 'HAND_END') return;

    const round = state.currentRound;
    const currentHand = round.hands[round.currentHandIndex];

    round.hands.push(makeEmptyHand());
    round.currentHandIndex++;

    state.currentPlayerId = currentHand.winner ?? state.currentPlayerId;
    state.phase = 'PLAYING';
  }

  private resolveRound(): void {
    const state = this.requireState();
    const round = state.currentRound;

    const roundWinner = determineRoundWinner(round.hands, [PLAYER_ID, OPPONENT_ID]);
    const trucoPoints = state.trucoState.accepted
      ? getTrucoPoints(state.trucoState.level)
      : state.trucoState.level !== 'none'
      ? getPreviousTrucoPoints(state.trucoState.level)
      : 1;

    if (roundWinner === PLAYER_ID) {
      state.score.player += trucoPoints;
    } else if (roundWinner === OPPONENT_ID) {
      state.score.opponent += trucoPoints;
    }

    state.phase = 'ROUND_END';

    if (state.score.player >= WINNING_SCORE || state.score.opponent >= WINNING_SCORE) {
      state.winner = state.score.player >= WINNING_SCORE ? PLAYER_ID : OPPONENT_ID;
      state.phase = 'GAME_END';
    }
  }

  callTruco(playerId: string): void {
    const state = this.requireState();
    if (!canCallTruco(state, playerId)) throw new Error('Cannot call truco now');

    const nextLevel = getNextTrucoLevel(state.trucoState.level);
    if (!nextLevel) throw new Error('Cannot raise further');

    state.trucoState.level = nextLevel;
    state.trucoState.calledBy = playerId;
    state.trucoState.pendingResponse = true;
    state.trucoState.accepted = false;
    state.phase = 'TRUCO_RESPONSE';
  }

  respondToTruco(accept: boolean, raise?: boolean): void {
    const state = this.requireState();
    if (!state.trucoState.pendingResponse) throw new Error('No pending truco');

    state.trucoState.pendingResponse = false;

    if (raise) {
      const responder = state.trucoState.calledBy === PLAYER_ID ? OPPONENT_ID : PLAYER_ID;
      const nextLevel = getNextTrucoLevel(state.trucoState.level);
      if (!nextLevel) throw new Error('Cannot raise further');
      state.trucoState.level = nextLevel;
      state.trucoState.calledBy = responder;
      state.trucoState.pendingResponse = true;
      state.trucoState.accepted = false;
      state.phase = 'TRUCO_RESPONSE';
      return;
    }

    if (accept) {
      state.trucoState.accepted = true;
      state.phase = 'PLAYING';
    } else {
      // Decliner loses, give points to caller
      const points = getPreviousTrucoPoints(state.trucoState.level);
      if (state.trucoState.calledBy === PLAYER_ID) {
        state.score.player += Math.max(points, 1);
      } else {
        state.score.opponent += Math.max(points, 1);
      }
      state.phase = 'ROUND_END';
      this.checkGameEnd();
    }
  }

  callEnvido(playerId: string, type: EnvidoType): void {
    const state = this.requireState();
    if (!canCallEnvido(state)) throw new Error('Cannot call envido now');

    const levelMap: Record<EnvidoType, typeof state.envidoState.level> = {
      envido: 'envido',
      real_envido: 'real_envido',
      falta_envido: 'falta_envido',
    };

    state.envidoState.level = levelMap[type];
    state.envidoState.calledBy = playerId;
    state.envidoState.pendingResponse = true;
    state.envidoState.accepted = false;
    state.phase = 'ENVIDO_RESPONSE';
  }

  respondToEnvido(accept: boolean, raise?: boolean): void {
    const state = this.requireState();
    if (!state.envidoState.pendingResponse) throw new Error('No pending envido');

    state.envidoState.pendingResponse = false;

    if (raise) {
      const responder = state.envidoState.calledBy === PLAYER_ID ? OPPONENT_ID : PLAYER_ID;
      const nextLevel = getNextEnvidoLevel(state.envidoState.level);
      if (!nextLevel) throw new Error('Cannot raise further');
      state.envidoState.level = nextLevel;
      state.envidoState.calledBy = responder;
      state.envidoState.pendingResponse = true;
      state.envidoState.accepted = false;
      state.phase = 'ENVIDO_RESPONSE';
      return;
    }

    if (accept) {
      state.envidoState.accepted = true;
      const winner =
        state.envidoState.playerValue >= state.envidoState.opponentValue ? PLAYER_ID : OPPONENT_ID;
      const points = this.calculateEnvidoPoints(state.envidoState.level, winner);
      if (winner === PLAYER_ID) state.score.player += points;
      else state.score.opponent += points;
    } else {
      // Decliner loses 1 point to caller
      if (state.envidoState.calledBy === PLAYER_ID) state.score.player += 1;
      else state.score.opponent += 1;
    }

    state.phase = 'PLAYING';
    this.checkGameEnd();
  }

  private calculateEnvidoPoints(level: EnvidoState['level'], winner: string): number {
    if (level === 'falta_envido') {
      const state = this.requireState();
      const loserScore = winner === PLAYER_ID ? state.score.opponent : state.score.player;
      return calculateFaltaEnvidoPoints(loserScore);
    }
    return level === 'envido' ? 2 : 3; // real_envido = 3
  }

  decideElevenHand(playerId: string, accept: boolean): void {
    const state = this.requireState();
    if (state.phase !== 'ELEVEN_HAND_DECISION') throw new Error('Not in eleven-hand phase');

    if (!accept) {
      const opponent = playerId === PLAYER_ID ? OPPONENT_ID : PLAYER_ID;
      if (opponent === PLAYER_ID) state.score.player += 1;
      else state.score.opponent += 1;
      state.phase = 'ROUND_END';
      this.checkGameEnd();
    } else {
      state.phase = 'PLAYING';
    }
  }

  private checkGameEnd(): void {
    const state = this.requireState();
    if (state.score.player >= WINNING_SCORE) {
      state.winner = PLAYER_ID;
      state.phase = 'GAME_END';
    } else if (state.score.opponent >= WINNING_SCORE) {
      state.winner = OPPONENT_ID;
      state.phase = 'GAME_END';
    }
  }

  getValidActions(playerId: string): Action[] {
    const state = this.requireState();
    const actions: Action[] = [];

    if (state.phase === 'TRUCO_RESPONSE' && state.trucoState.calledBy !== playerId) {
      actions.push({ type: 'ACCEPT' });
      actions.push({ type: 'DECLINE' });
      const nextLevel = getNextTrucoLevel(state.trucoState.level);
      if (nextLevel) actions.push({ type: 'RAISE' });
      return actions;
    }

    if (state.phase === 'ENVIDO_RESPONSE' && state.envidoState.calledBy !== playerId) {
      actions.push({ type: 'ACCEPT' });
      actions.push({ type: 'DECLINE' });
      const nextLevel = getNextEnvidoLevel(state.envidoState.level);
      if (nextLevel) actions.push({ type: 'RAISE' });
      return actions;
    }

    if (state.phase === 'PLAYING' && state.currentPlayerId === playerId) {
      const player = this.getPlayer(playerId);
      player.hand.forEach((_, i) => actions.push({ type: 'PLAY_CARD', cardIndex: i }));

      if (canCallTruco(state, playerId)) {
        const nextLevel = getNextTrucoLevel(state.trucoState.level);
        if (nextLevel === 'truco') actions.push({ type: 'CALL_TRUCO' });
        if (nextLevel === 'retruco') actions.push({ type: 'CALL_RETRUCO' });
        if (nextLevel === 'vale_quatro') actions.push({ type: 'CALL_VALE_QUATRO' });
        if (nextLevel === 'vale_seis') actions.push({ type: 'CALL_VALE_SEIS' });
      }

      if (canCallEnvido(state)) {
        actions.push({ type: 'CALL_ENVIDO' });
        actions.push({ type: 'CALL_REAL_ENVIDO' });
        actions.push({ type: 'CALL_FALTA_ENVIDO' });
      }
    }

    return actions;
  }

  getGameState(): GameState {
    return this.requireState();
  }

  getPlayerHand(playerId: string): Card[] {
    return this.getPlayer(playerId).hand;
  }

  isGameOver(): boolean {
    return this.state?.phase === 'GAME_END';
  }

  isRoundOver(): boolean {
    return this.state?.phase === 'ROUND_END' || this.state?.phase === 'GAME_END';
  }

  private getPlayer(playerId: string): Player {
    const state = this.requireState();
    const player = state.players.find(p => p.id === playerId);
    if (!player) throw new Error(`Player ${playerId} not found`);
    return player;
  }

  private requireState(): GameState {
    if (!this.state) throw new Error('Game not started');
    return this.state;
  }
}
