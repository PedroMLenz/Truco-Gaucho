import { Card, DeckType, GameState } from './types';
import { calculateEnvido, getCardStrength, isManilha } from './rules';

export type HintType = 'card' | 'strategy' | 'info' | 'warning' | 'tip';

export interface Hint {
  title: string;
  body: string;
  type: HintType;
}

// ─── Card names ────────────────────────────────────────────────────────────────

function manilhaName(card: Card): string | null {
  const key = `${card.suit}-${card.value}`;
  const names: Record<string, string> = {
    'clubs-4': 'Zap',
    'clubs-1': 'Zap',
    'spades-7': 'Escopeta (Espadilha)',
    'spades-A': 'Escopão',
    'spades-1': 'Escopão',
    'diamonds-7': 'Pica-fumo',
  };
  return names[key] ?? null;
}

function manilhaRank(card: Card): number {
  const s = getCardStrength(card);
  if (s === 14) return 1;
  if (s === 13) return 2;
  if (s === 12) return 3;
  if (s === 11) return 4;
  return 0;
}

function cardLabel(card: Card, deckType: DeckType): string {
  const suitNames: Record<string, Record<string, string>> = {
    french: {
      clubs: 'Paus', spades: 'Espadas', hearts: 'Copas', diamonds: 'Ouros',
    },
    spanish: {
      clubs: 'Bastos', spades: 'Espadas', hearts: 'Copas', diamonds: 'Ouros',
    },
  };
  const suit = suitNames[deckType]?.[card.suit] ?? card.suit;
  const val = card.value === 'A' ? 'Ás' : card.value;
  return `${val} de ${suit}`;
}

function strengthLabel(s: number): string {
  if (s >= 14) return 'mais forte do jogo';
  if (s === 13) return '2ª mais forte do jogo';
  if (s === 12) return '3ª mais forte do jogo';
  if (s === 11) return '4ª mais forte do jogo';
  if (s >= 8)   return 'carta forte';
  if (s >= 4)   return 'carta média';
  return 'carta fraca';
}

// ─── Per-card hints ───────────────────────────────────────────────────────────

function cardHints(hand: Card[], deckType: DeckType): Hint[] {
  const hints: Hint[] = [];

  for (const card of hand) {
    const label = cardLabel(card, deckType);
    const strength = getCardStrength(card);
    const mName = manilhaName(card);

    if (mName) {
      const rank = manilhaRank(card);
      hints.push({
        type: 'card',
        title: `🃏 ${label} → ${mName}`,
        body: rank === 1
          ? `Esta é a carta MAIS FORTE do truco! Guarde-a para o momento decisivo.`
          : rank === 2
          ? `2ª manilha mais forte. Quase imbatível — use com confiança.`
          : rank === 3
          ? `3ª manilha. Muito forte, mas pode perder para Zap e Escopeta.`
          : `4ª manilha (mais fraca das 4 manilhas). Ainda vence qualquer carta comum.`,
      });
    } else {
      const sl = strengthLabel(strength);
      const tip =
        strength >= 10 ? `O ${card.value === '3' ? '3' : card.value} é a ${strength === 10 ? '1ª' : '2ª'} carta mais forte fora das manilhas.` :
        strength === 8  ? `O Ás/1 é a 3ª mais forte fora das manilhas.` :
        strength === 7  ? `Rei/12 é útil para empatar ou ganhar cartas fracas.` :
        strength === 6  ? `Valete/11 é carta média-fraca.` :
        strength === 5  ? `Dama/10 é carta média-fraca.` :
        strength === 4  ? `O 7 pode ganhar cartas mais fracas.` :
        `Carta fraca — útil para "queimar" sem desperdiçar as boas.`;

      hints.push({
        type: 'card',
        title: `🃏 ${label} — ${sl}`,
        body: tip,
      });
    }
  }

  return hints;
}

// ─── Strategy hints ───────────────────────────────────────────────────────────

function strategyHints(state: GameState, deckType: DeckType): Hint[] {
  const hints: Hint[] = [];
  const hand = state.players[0].hand;
  if (hand.length === 0) return hints;

  const envidoVal = calculateEnvido(hand);
  const manilhas  = hand.filter(isManilha);
  const highCards = hand.filter(c => !isManilha(c) && getCardStrength(c) >= 8);
  const { score, trucoState, envidoState, phase } = state;

  // Envido hint
  if (phase === 'PLAYING' || phase === 'ENVIDO_PHASE') {
    const firstHandPlayed = state.currentRound.hands[0].plays.length > 0;
    if (!firstHandPlayed && envidoState.level === 'none') {
      const envidoTip =
        envidoVal >= 31 ? `Seu envido é ${envidoVal} — excelente! Vale cantar Falta Envido.` :
        envidoVal >= 27 ? `Seu envido é ${envidoVal} — bom. Vale cantar Real Envido ou Envido.` :
        envidoVal >= 22 ? `Seu envido é ${envidoVal} — médio. Cantar Envido tem risco.` :
        `Seu envido é ${envidoVal} — fraco. Evite cantar Envido.`;
      hints.push({ type: 'strategy', title: `📊 Envido: ${envidoVal} pontos`, body: envidoTip });
    }
  }

  // Truco hint
  if (phase === 'PLAYING' && trucoState.level === 'none') {
    const handStrength = manilhas.length * 30 + highCards.length * 10;
    const trucoTip =
      manilhas.length >= 2 ? `Você tem ${manilhas.length} manilhas! Mão fortíssima — cante Truco com confiança.` :
      manilhas.length === 1 && highCards.length >= 1 ? `Você tem 1 manilha e carta(s) forte(s). Boa mão para cantar Truco.` :
      highCards.length >= 2 ? `Duas cartas fortes. Mão razoável — cantar Truco é viável.` :
      `Mão fraca. Evite cantar Truco a não ser para blefar.`;
    hints.push({ type: 'strategy', title: '⚔️ Cantar Truco?', body: trucoTip });
  }

  // Respond to truco
  if (phase === 'TRUCO_RESPONSE' && trucoState.calledBy === 'opponent') {
    const myStrength = manilhas.length * 30 + highCards.length * 10;
    const tip =
      manilhas.length >= 1 ? `Você tem manilha(s) — aceite sem medo. Pode até Retruciar se tiver 2 manilhas.` :
      highCards.length >= 2 ? `Mão razoável — aceitar é válido.` :
      `Mão fraca. Correr (recusar) te dá 1 ponto ao adversário, mas evita perder 3.`;
    hints.push({ type: 'warning', title: '⚠️ IA cantou Truco!', body: tip });
  }

  // Respond to envido
  if (phase === 'ENVIDO_RESPONSE' && envidoState.calledBy === 'opponent') {
    const tip =
      envidoVal >= 27 ? `Seu envido (${envidoVal}) é forte — aceite!` :
      envidoVal >= 22 ? `Envido médio (${envidoVal}). Risco moderado ao aceitar.` :
      `Envido fraco (${envidoVal}). Correr evita perder pontos.`;
    hints.push({ type: 'warning', title: '⚠️ IA cantou Envido!', body: tip });
  }

  // Score situation
  if (score.opponent >= 10) {
    hints.push({
      type: 'warning',
      title: '🚨 IA perto de vencer!',
      body: `IA tem ${score.opponent} pontos. Uma derrota no Truco pode encerrar o jogo. Jogue com cuidado.`,
    });
  }
  if (score.player >= 10) {
    hints.push({
      type: 'strategy',
      title: '🏆 Você está perto de vencer!',
      body: `${score.player} pontos! Uma vitória de rodada pode bastar. Considere cantar Truco se tiver mão boa.`,
    });
  }

  return hints;
}

// ─── Educational tips ─────────────────────────────────────────────────────────

const GENERAL_TIPS: Hint[] = [
  {
    type: 'info',
    title: '📖 Ordem das manilhas',
    body: 'Do mais forte ao mais fraco:\n1º Zap (4 de Paus/Bastos)\n2º Escopeta (7 de Espadas)\n3º Escopão (Ás de Espadas)\n4º Pica-fumo (7 de Ouros)\n\nManilha vence qualquer carta comum.',
  },
  {
    type: 'info',
    title: '📖 Ordem das cartas comuns',
    body: 'Do mais forte ao mais fraco:\n3 → 2 → Ás/1 → Rei/12 → Valete/11 → Dama/10 → 7 → 6 → 5 → 4',
  },
  {
    type: 'info',
    title: '📖 Como funciona o Truco',
    body: 'Truco = jogo vale 3 pts\nRetruco = jogo vale 6 pts\nVale Quatro = jogo vale 9 pts\nVale Seis = jogo vale 12 pts\n\nSe recusar o Truco, o adversário ganha os pontos do nível anterior.',
  },
  {
    type: 'info',
    title: '📖 Como calcular o Envido',
    body: 'Pegue suas 2 cartas do mesmo naipe com maior valor e some + 20.\n\nEx: 7 de Copas + 5 de Copas = 7 + 5 + 20 = 32 pontos.\n\nSe não tiver 2 cartas do mesmo naipe, vale só a maior carta.',
  },
  {
    type: 'info',
    title: '📖 Mão de 11',
    body: 'Quando você tem 11 pontos, pode ver suas cartas e decidir se joga.\n• Recusar: adversário ganha 1 ponto\n• Aceitar: rodada vale 3 pontos (sem poder cantar truco)',
  },
  {
    type: 'tip',
    title: '💡 Dica: primeira carta',
    body: 'Na primeira mão, evite jogar sua manilha. Comece com uma carta média para "sondar" o adversário. Guarde o forte para a decisão.',
  },
  {
    type: 'tip',
    title: '💡 Dica: blefe',
    body: 'Cantar Truco com mão fraca (blefe) pode funcionar se o adversário costuma correr. Mas use com moderação — o adversário aprende seu padrão.',
  },
  {
    type: 'tip',
    title: '💡 Dica: quando correr',
    body: 'Correr (recusar) não é vergonha! Se sua mão é fraca e o adversário cantou Truco, ceder 1 ponto é melhor que perder 3.',
  },
  {
    type: 'tip',
    title: '💡 Dica: empate na 1ª mão',
    body: 'Se a primeira mão empatou (mesma carta), quem ganhar a segunda mão vence a rodada.',
  },
];

// ─── Main export ──────────────────────────────────────────────────────────────

export function generateHints(state: GameState, deckType: DeckType): Hint[] {
  const hand = state.players[0].hand;
  if (hand.length === 0) return GENERAL_TIPS;

  return [
    ...cardHints(hand, deckType),
    ...strategyHints(state, deckType),
    ...GENERAL_TIPS,
  ];
}
