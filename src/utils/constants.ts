// ─── Identidade Gaúcha ────────────────────────────────────────────────────────
// Paleta inspirada em madeira rústica, couro curtido e bandeira do RS

export const COLORS = {
  // Fundos — madeira
  background:  '#3E2723',   // Ipê escuro
  surface:     '#5D4037',   // Cedro
  surfaceAlt:  '#6D4C41',   // Couro curtido

  // Mesa de jogo
  felt:        '#1B5E20',   // Feltro verde
  feltDark:    '#144D18',   // Sombra do feltro

  // Ações principais (cultura gaúcha)
  primary:     '#C62828',   // Vermelho bandeira RS  → Truco
  secondary:   '#F9A825',   // Amarelo ouro          → destaques
  success:     '#2E7D32',   // Verde mate            → aceitar / vitória
  danger:      '#B71C1C',   // Vermelho escuro       → recusar / derrota
  warning:     '#FFB300',   // Ouro metal            → alerta / raise

  // Texto
  text:        '#FAFAF8',   // Branco carta
  textMuted:   '#D4A574',   // Corda de laço

  // Cartas
  cardRed:     '#C62828',
  cardBlack:   '#3E2723',
  cardWhite:   '#F5F5DC',   // Creme envelhecido

  // Borda
  border:      '#8D6E63',   // Pinus claro
} as const;

export const SPACING = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
} as const;

export const RADIUS = {
  sm:   8,
  md:   12,
  lg:   16,
  full: 9999,
} as const;

export const ANIMATION = {
  fast:     200,
  normal:   300,
  slow:     500,
  cardFlip: 400,
  cardSlide: 250,
  scoring:  500,
} as const;

export const WINNING_SCORE = 12;
