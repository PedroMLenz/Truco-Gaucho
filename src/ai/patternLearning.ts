import { Action, ActionType } from '../engine/types';

export interface PlayerPattern {
  aggression: number;       // 0-1: how often calls truco
  bluffRate: number;        // 0-1: estimated bluff frequency
  trucoThreshold: number;   // estimated min strength to call truco (0-100)
  foldRate: number;         // 0-1: how often declines challenges
  totalActions: number;
}

interface ActionRecord {
  type: ActionType;
  timestamp: number;
}

const DEFAULT_PATTERN: PlayerPattern = {
  aggression: 0.5,
  bluffRate: 0.1,
  trucoThreshold: 50,
  foldRate: 0.3,
  totalActions: 0,
};

export class PatternLearner {
  private records: ActionRecord[] = [];
  private trucoCalls = 0;
  private envidoCalls = 0;
  private accepts = 0;
  private declines = 0;
  private cardPlays = 0;

  recordAction(action: Action): void {
    this.records.push({ type: action.type, timestamp: Date.now() });

    switch (action.type) {
      case 'CALL_TRUCO':
      case 'CALL_RETRUCO':
      case 'CALL_VALE_QUATRO':
      case 'CALL_VALE_SEIS':
        this.trucoCalls++;
        break;
      case 'CALL_ENVIDO':
      case 'CALL_REAL_ENVIDO':
      case 'CALL_FALTA_ENVIDO':
        this.envidoCalls++;
        break;
      case 'ACCEPT':
        this.accepts++;
        break;
      case 'DECLINE':
        this.declines++;
        break;
      case 'PLAY_CARD':
        this.cardPlays++;
        break;
    }
  }

  analyzePattern(): PlayerPattern {
    const total = this.records.length;
    if (total < 5) return { ...DEFAULT_PATTERN };

    const challenges = this.accepts + this.declines;
    const foldRate = challenges > 0 ? this.declines / challenges : DEFAULT_PATTERN.foldRate;
    const aggression = this.cardPlays > 0 ? this.trucoCalls / this.cardPlays : DEFAULT_PATTERN.aggression;

    // Estimate bluff rate: if player calls truco often but folds to counter → may be bluffing
    const bluffRate = aggression > 0.4 && foldRate > 0.5 ? 0.3 : 0.1;

    // Estimate truco threshold: aggressive player has lower threshold
    const trucoThreshold = Math.max(20, 70 - aggression * 50);

    return {
      aggression: Math.min(1, aggression),
      bluffRate,
      trucoThreshold,
      foldRate,
      totalActions: total,
    };
  }

  reset(): void {
    this.records = [];
    this.trucoCalls = 0;
    this.envidoCalls = 0;
    this.accepts = 0;
    this.declines = 0;
    this.cardPlays = 0;
  }
}
