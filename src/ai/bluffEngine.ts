import { GameState } from '../engine/types';
import { HandEvaluation } from './handEvaluator';
import { Difficulty } from '../context/SettingsContext';

export function shouldBluff(
  gameState: GameState,
  evaluation: HandEvaluation,
  difficulty: Difficulty = 'medium'
): boolean {
  if (difficulty === 'easy') return false;
  if (evaluation.strength > 60) return false;

  let frequency = difficulty === 'hard' ? 0.18 : 0.08;

  const { score } = gameState;
  const scoreDiff = score.opponent - score.player;
  if (scoreDiff >= 8) frequency += 0.15;
  else if (scoreDiff >= 4) frequency += 0.07;
  if (score.player >= 10) frequency += 0.10;
  if (score.opponent >= 10) frequency -= 0.05;

  const cap = difficulty === 'hard' ? 0.45 : 0.30;
  return Math.random() < Math.max(0, Math.min(cap, frequency));
}

export function shouldBluffEnvido(
  gameState: GameState,
  evaluation: HandEvaluation,
  difficulty: Difficulty = 'medium'
): boolean {
  if (difficulty === 'easy') return false;
  if (evaluation.envidoValue >= 28) return false;

  const { score } = gameState;
  const scoreDiff = score.opponent - score.player;

  let frequency = difficulty === 'hard' ? 0.12 : 0.05;
  if (scoreDiff >= 6) frequency += 0.10;

  return Math.random() < frequency;
}
