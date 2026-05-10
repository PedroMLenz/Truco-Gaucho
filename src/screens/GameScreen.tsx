import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButtons } from '../components/ActionButtons/ActionButtons';
import { GameTable } from '../components/GameTable/GameTable';
import { HintModal } from '../components/HintModal/HintModal';
import { ScoreBoard } from '../components/ScoreBoard/ScoreBoard';
import { useGame } from '../context/GameContext';
import { useSettings } from '../context/SettingsContext';
import { generateHints } from '../engine/hintEngine';
import { COLORS, SPACING } from '../utils/constants';

interface GameScreenProps {
  onNavigate: (screen: 'home' | 'history') => void;
}

export function GameScreen({ onNavigate }: GameScreenProps) {
  const {
    gameState,
    isAIThinking,
    playCard,
    callTruco,
    callEnvido,
    respondToChallenge,
    decideElevenHand,
    startNextRound,
    quitGame,
    getValidActions,
  } = useGame();
  const { settings } = useSettings();
  const [hintVisible, setHintVisible] = useState(false);

  useEffect(() => {
    if (!gameState) return;

    if (gameState.phase === 'GAME_END') {
      const won = gameState.winner === 'player';
      Haptics.notificationAsync(
        won
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error
      );
      Alert.alert(
        won ? 'Vitória!' : 'Derrota',
        `Placar: ${gameState.score.player} × ${gameState.score.opponent}`,
        [
          { text: 'Histórico', onPress: () => { quitGame(); onNavigate('history'); } },
          { text: 'Menu',      onPress: () => { quitGame(); onNavigate('home');    } },
        ]
      );
    }

    if (gameState.phase === 'ROUND_END') {
      setTimeout(() => startNextRound(), 1500);
    }

    if (gameState.phase === 'ELEVEN_HAND_DECISION' && gameState.score.player === 11) {
      Alert.alert(
        'Mão de 11',
        'Você está com 11 pontos. Quer jogar esta rodada?\n(Não pode cantar truco. Vale 3 pontos)',
        [
          { text: 'Recusar (-1pt para mim)', onPress: () => decideElevenHand(false) },
          { text: 'Aceitar (jogar)', onPress: () => decideElevenHand(true) },
        ]
      );
    }
  }, [gameState?.phase, gameState?.winner]);

  if (!gameState) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Nenhuma partida em andamento.</Text>
        <Pressable onPress={() => onNavigate('home')}>
          <Text style={styles.link}>← Menu</Text>
        </Pressable>
      </View>
    );
  }

  const round = gameState.currentRound;
  const currentHand = round.hands[round.currentHandIndex];
  const playerHand = gameState.players[0].hand;
  const opponentCardCount = gameState.players[1].hand.length;
  const validActions = getValidActions();
  const canPlay =
    gameState.phase === 'PLAYING' &&
    gameState.currentPlayerId === 'player' &&
    !isAIThinking &&
    !gameState.trucoState.pendingResponse &&
    !gameState.envidoState.pendingResponse;

  const showChallenge =
    (gameState.phase === 'TRUCO_RESPONSE' && gameState.trucoState.calledBy === 'opponent') ||
    (gameState.phase === 'ENVIDO_RESPONSE' && gameState.envidoState.calledBy === 'opponent');

  const hints = generateHints(gameState, settings.deckType);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => onNavigate('home')} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={16} color={COLORS.textMuted} />
            <Text style={styles.backText}>Menu</Text>
          </Pressable>

          {/* Hint button */}
          {settings.hintsEnabled && (
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setHintVisible(true);
              }}
              style={styles.hintBtn}
            >
              <Ionicons name="bulb-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.hintLabel}>Dicas</Text>
            </Pressable>
          )}
        </View>

        <ScoreBoard
          playerScore={gameState.score.player}
          opponentScore={gameState.score.opponent}
          trucoLevel={gameState.trucoState.level}
          roundNumber={round.number}
        />
      </View>

      {/* Hand result banner */}
      {gameState.phase === 'HAND_END' && (() => {
        const hand = gameState.currentRound.hands[gameState.currentRound.currentHandIndex];
        const won = hand.winner === 'player';
        const tied = hand.winner === null;
        return (
          <View style={[styles.challengeBanner, tied ? styles.tieBanner : won ? styles.winBanner : styles.loseBanner]}>
            <View style={styles.bannerContent}>
              <Ionicons
                name={tied ? 'remove-circle-outline' : won ? 'checkmark-circle' : 'close-circle'}
                size={18}
                color="#fff"
              />
              <Text style={styles.challengeText}>
                {tied ? 'Empate nessa mão!' : won ? 'Você ganhou essa mão!' : 'IA ganhou essa mão!'}
              </Text>
            </View>
          </View>
        );
      })()}

      {/* Challenge prompt */}
      {showChallenge && (
        <View style={styles.challengeBanner}>
          <Text style={styles.challengeText}>
            {gameState.phase === 'TRUCO_RESPONSE'
              ? `IA cantou ${gameState.trucoState.level.replace('_', ' ').toUpperCase()}!`
              : `IA cantou ${gameState.envidoState.level.replace('_', ' ').toUpperCase()}!`}
          </Text>
        </View>
      )}

      {/* Game table */}
      <GameTable
        currentHandPlays={currentHand.plays}
        handWinner={currentHand.winner}
        playerHand={playerHand}
        opponentCardCount={opponentCardCount}
        onPlayCard={playCard}
        canPlay={canPlay}
        isAIThinking={isAIThinking}
      />

      {/* Action buttons */}
      <ActionButtons
        phase={gameState.phase}
        validActions={validActions}
        onTruco={callTruco}
        onEnvido={callEnvido}
        onAccept={() => respondToChallenge('accept')}
        onDecline={() => respondToChallenge('decline')}
        onRaise={() => respondToChallenge('raise')}
        disabled={isAIThinking}
      />

      {/* Hint modal */}
      <HintModal
        visible={hintVisible}
        hints={hints}
        onClose={() => setHintVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    padding: 4,
  },
  backText: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  hintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hintLabel: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  challengeBanner: {
    backgroundColor: COLORS.warning,
    marginHorizontal: SPACING.md,
    borderRadius: 8,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  winBanner:  { backgroundColor: COLORS.success },
  loseBanner: { backgroundColor: COLORS.danger },
  tieBanner:  { backgroundColor: COLORS.textMuted },
  challengeText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  empty: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 16,
  },
  link: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
