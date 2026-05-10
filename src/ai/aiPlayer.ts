import { GameEngine } from '../engine/gameEngine';
import { Action, GameState } from '../engine/types';
import { evaluateHand, HandEvaluation } from './handEvaluator';
import {
  chooseCard,
  getThinkingDelayMs,
  respondToEnvido,
  respondToTruco,
  shouldCallEnvido,
  shouldCallTruco,
} from './decisionMaker';
import { PatternLearner } from './patternLearning';
import { Difficulty } from '../context/SettingsContext';

const OPPONENT_ID = 'opponent';

// Erro aleatório por dificuldade (jogada subótima)
const NOISE: Record<Difficulty, number> = {
  easy:   0.28,   // erra bastante
  medium: 0.10,   // comportamento atual
  hard:   0.03,   // quase nunca erra
};

export class AIPlayer {
  difficulty: Difficulty = 'medium';
  private patternLearner = new PatternLearner();

  recordPlayerAction(action: Action): void {
    this.patternLearner.recordAction(action);
  }

  async makeDecision(engine: GameEngine): Promise<void> {
    const state = engine.getGameState();
    const validActions = engine.getValidActions(OPPONENT_ID);

    if (validActions.length === 0) return;

    const hand = engine.getPlayerHand(OPPONENT_ID);
    const evaluation = evaluateHand(hand);

    const { action, delay } = this.decide(state, evaluation, validActions, engine);
    if (!action) return;

    await sleep(delay);
    action();
  }

  private decide(
    state: GameState,
    evaluation: HandEvaluation,
    validActions: Action[],
    engine: GameEngine
  ): { action: (() => void) | null; delay: number } {
    const has = (type: Action['type']) => validActions.some(a => a.type === type);
    const pattern = this.patternLearner.analyzePattern();
    const diff = this.difficulty;

    // --- Responder ao truco ---
    if (state.phase === 'TRUCO_RESPONSE' && state.trucoState.calledBy !== OPPONENT_ID) {
      const response = respondToTruco(evaluation, state, state.trucoState.level, diff);
      return {
        delay: getThinkingDelayMs(evaluation.strength / 100, diff),
        action: () => {
          if (response === 'raise' && has('RAISE')) engine.respondToTruco(false, true);
          else if (response === 'accept')           engine.respondToTruco(true);
          else                                      engine.respondToTruco(false);
        },
      };
    }

    // --- Responder ao envido ---
    if (state.phase === 'ENVIDO_RESPONSE' && state.envidoState.calledBy !== OPPONENT_ID) {
      const response = respondToEnvido(evaluation, state, diff);
      return {
        delay: getThinkingDelayMs(evaluation.envidoValue / 40, diff),
        action: () => {
          if (response === 'raise' && has('RAISE')) engine.respondToEnvido(false, true);
          else if (response === 'accept')           engine.respondToEnvido(true);
          else                                      engine.respondToEnvido(false);
        },
      };
    }

    // --- Mão de 11 ---
    if (state.phase === 'ELEVEN_HAND_DECISION') {
      const threshold = diff === 'easy' ? 65 : diff === 'hard' ? 40 : 50;
      const accept = evaluation.strength > threshold;
      return {
        delay: getThinkingDelayMs(0.5, diff),
        action: () => engine.decideElevenHand(OPPONENT_ID, accept),
      };
    }

    // --- Fase de jogo ---
    if (state.phase === 'PLAYING' && state.currentPlayerId === OPPONENT_ID) {
      const hand = engine.getPlayerHand(OPPONENT_ID);

      // Envido primeiro (antes da primeira carta)
      if (has('CALL_ENVIDO') && shouldCallEnvido(evaluation, state, diff)) {
        return {
          delay: getThinkingDelayMs(0.7, diff),
          action: () => {
            if (evaluation.envidoValue >= 31)      engine.callEnvido(OPPONENT_ID, 'falta_envido');
            else if (evaluation.envidoValue >= 27) engine.callEnvido(OPPONENT_ID, 'real_envido');
            else                                   engine.callEnvido(OPPONENT_ID, 'envido');
          },
        };
      }

      // Truco
      if (has('CALL_TRUCO') && shouldCallTruco(evaluation, state, pattern, diff)) {
        return {
          delay: getThinkingDelayMs(evaluation.strength / 100, diff),
          action: () => engine.callTruco(OPPONENT_ID),
        };
      }

      // Jogar carta (com ruído por dificuldade)
      const cardIdx = chooseCard(hand, state, evaluation);
      const noise = NOISE[diff];
      const actualIdx = Math.random() < noise
        ? Math.floor(Math.random() * hand.length)
        : cardIdx;

      return {
        delay: getThinkingDelayMs(evaluation.strength / 100, diff),
        action: () => engine.playCard(OPPONENT_ID, actualIdx),
      };
    }

    return { action: null, delay: 0 };
  }

  resetSession(): void {
    this.patternLearner.reset();
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
