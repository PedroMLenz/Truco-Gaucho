# ♞ Truco Gaúcho

> Jogo de Truco Gaúcho para Android e iOS — 1v1 contra Inteligência Artificial.

---

## Sobre

Truco Gaúcho completo, fiel às regras do Rio Grande do Sul. Jogue contra uma IA com aprendizado de padrões, blefe e três níveis de dificuldade. Baralho francês ou espanhol, sons, música e feedback tátil incluídos.

---

## Funcionalidades

### Jogo
- Regras completas do Truco Gaúcho
- **Truco** → Retruco → Vale Quatro → Vale Seis
- **Envido** → Real Envido → Falta Envido
- **Mão de 11** com decisão do jogador
- Placar até 15 pontos
- Pausa e retomada de partida em andamento

### Inteligência Artificial
| Nível | Comportamento |
|-------|---------------|
| Fácil | Não canta truco, sem blefe, erra jogadas — ideal para aprender |
| Médio | Equilíbrio entre agressividade e cautela, blefe ocasional |
| Difícil | Agressiva, levanta desafios, blefa, aprende seus padrões |

- **Avaliação de mão** com pontuação de força
- **Motor de blefe** baseado em probabilidade e contexto
- **Aprendizado de padrões** — a IA adapta respostas ao histórico de jogadas

### Experiência
- Suporte a baralho **francês** e **espanhol**
- Efeitos sonoros + trilha musical (ativáveis independentemente)
- **Feedback tátil** (haptics) em eventos importantes
- Sistema de **dicas** contextual por rodada
- Velocidade de animação ajustável (Lento / Normal / Rápido)

### Histórico & Estatísticas
- Registro de todas as partidas jogadas
- Win rate, sequência atual e recorde de vitórias consecutivas

---

## Telas

```
Home ──► Novo Jogo ──► GameScreen
     ──► Continuar
     ──► Histórico
     ──► Configurações
```

---

## Stack

| Camada | Tecnologia |
|--------|------------|
| Framework | React Native + Expo ~54 |
| Linguagem | TypeScript |
| Áudio | expo-av |
| Haptics | expo-haptics |
| Persistência | @react-native-async-storage/async-storage |
| Ícones | @expo/vector-icons (Ionicons + MaterialCommunityIcons) |
| Safe Area | react-native-safe-area-context |

---

## Estrutura

```
src/
├── ai/
│   ├── aiPlayer.ts          # Controlador principal da IA
│   ├── bluffEngine.ts       # Lógica de blefe
│   ├── decisionMaker.ts     # Escolha de carta e resposta a desafios
│   ├── handEvaluator.ts     # Avaliação de força da mão
│   └── patternLearning.ts   # Aprendizado de padrões do jogador
├── engine/
│   ├── gameEngine.ts        # Motor de jogo (estado e transições)
│   ├── rules.ts             # Regras do Truco Gaúcho
│   ├── deck.ts              # Geração e embaralhamento de baralho
│   ├── hintEngine.ts        # Geração de dicas contextuais
│   └── types.ts             # Tipos compartilhados
├── components/
│   ├── Card/                # Carta visual
│   ├── GameTable/           # Mesa de jogo
│   ├── ScoreBoard/          # Placar
│   ├── ActionButtons/       # Botões de ação (truco, envido, resposta)
│   └── HintModal/           # Modal de dicas
├── screens/
│   ├── HomeScreen.tsx
│   ├── GameScreen.tsx
│   ├── HistoryScreen.tsx
│   └── SettingsScreen.tsx
├── context/
│   ├── GameContext.tsx      # Estado global do jogo
│   └── SettingsContext.tsx  # Configurações persistidas
└── services/
    ├── soundService.ts      # Gerenciamento de áudio
    └── storage.ts           # Persistência de histórico
```

---

## Como rodar

**Pré-requisitos:** Node.js 18+, Expo CLI, Android Studio ou dispositivo físico com Expo Go.

```bash
# Instalar dependências
cd truco-gaucho
npm install

# Iniciar
npx expo start

# Android
npx expo start --android

# iOS
npx expo start --ios
```

---

## Regras implementadas

- Cada rodada tem até 3 mãos; vence quem ganhar 2
- Envido só pode ser cantado na primeira mão
- Mão de 11: jogador com 11 pontos decide aceitar (joga normalmente, vale 3) ou recusar (−1 ponto para si)
- Hierarquia de cartas do Truco Gaúcho com manilhas variáveis por rodada
- Pontuação de truco: 1 (recusado) / 2 (truco) / 3 (retruco) / 4 (vale quatro) / 6 (vale seis)

---

*Rio Grande do Sul · Tradição Gaúcha*
