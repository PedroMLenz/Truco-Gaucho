import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Card, Play } from '../../engine/types';
import { COLORS, RADIUS, SPACING } from '../../utils/constants';
import { CardComponent } from '../Card/Card';

interface GameTableProps {
  currentHandPlays: Play[];
  handWinner: string | null;
  playerHand: Card[];
  opponentCardCount: number;
  onPlayCard: (index: number) => void;
  canPlay: boolean;
  isAIThinking: boolean;
}

export function GameTable({
  currentHandPlays,
  handWinner,
  playerHand,
  opponentCardCount,
  onPlayCard,
  canPlay,
  isAIThinking,
}: GameTableProps) {
  const playerPlay   = currentHandPlays.find(p => p.playerId === 'player');
  const opponentPlay = currentHandPlays.find(p => p.playerId === 'opponent');

  return (
    <View style={styles.container}>
      <OpponentArea count={opponentCardCount} isThinking={isAIThinking} />

      <View style={styles.table}>
        <PlayedCardSlot play={opponentPlay}  label="IA"   isWinner={handWinner === 'opponent'} />
        <View style={styles.divider} />
        <PlayedCardSlot play={playerPlay}    label="Você" isWinner={handWinner === 'player'} />
      </View>

      <PlayerArea hand={playerHand} onPlay={onPlayCard} canPlay={canPlay} />
    </View>
  );
}

// ─── Opponent area ────────────────────────────────────────────────────────────

function OpponentArea({ count, isThinking }: { count: number; isThinking: boolean }) {
  const thinkingOpacity = useRef(new Animated.Value(1)).current;

  // Thinking pulse
  useEffect(() => {
    Animated.timing(thinkingOpacity, {
      toValue: isThinking ? 0.5 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isThinking]);

  // Deal animation — slide down from above
  const slideAnims  = useRef([0, 1, 2].map(() => new Animated.Value(-120))).current;
  const opacityAnims = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (count !== 3 || prevCountRef.current === 3) return;
    prevCountRef.current = count;

    slideAnims.forEach(a => a.setValue(-120));
    opacityAnims.forEach(a => a.setValue(0));

    Animated.stagger(90, [0, 1, 2].map(i =>
      Animated.parallel([
        Animated.spring(slideAnims[i], { toValue: 0, useNativeDriver: true, friction: 7, tension: 80 }),
        Animated.timing(opacityAnims[i], { toValue: 1, duration: 220, useNativeDriver: true }),
      ])
    )).start();
  }, [count]);

  useEffect(() => {
    if (count < 3) prevCountRef.current = count;
  }, [count]);

  return (
    <View style={styles.opponentArea}>
      {isThinking && <Text style={styles.thinkingLabel}>pensando...</Text>}
      <Animated.View style={[styles.handRow, { opacity: thinkingOpacity }]}>
        {Array.from({ length: count }).map((_, i) => (
          <Animated.View
            key={i}
            style={{
              marginHorizontal: 2,
              transform: [{ translateY: slideAnims[i] }],
              opacity: opacityAnims[i],
            }}
          >
            <CardComponent
              card={{ id: `back-${i}`, value: 'A', suit: 'clubs', deckType: 'french' }}
              faceUp={false}
              size="medium"
            />
          </Animated.View>
        ))}
      </Animated.View>
    </View>
  );
}

// ─── Played card slot ─────────────────────────────────────────────────────────

function PlayedCardSlot({ play, label, isWinner }: { play: Play | undefined; label: string; isWinner: boolean }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: play ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 200,
    }).start();
  }, [!!play]);

  return (
    <View style={styles.slot}>
      <Text style={styles.slotLabel}>{label}</Text>
      {play ? (
        <Animated.View style={[isWinner && styles.winnerGlow, { transform: [{ scale: scaleAnim }] }]}>
          <CardComponent card={play.card} faceUp size="large" />
        </Animated.View>
      ) : (
        <View style={styles.emptySlot} />
      )}
    </View>
  );
}

// ─── Player area ──────────────────────────────────────────────────────────────

function PlayerArea({ hand, onPlay, canPlay }: { hand: Card[]; onPlay: (i: number) => void; canPlay: boolean }) {
  // 3 persistent animated values — reused each deal
  const slideAnims   = useRef([0, 1, 2].map(() => new Animated.Value(120))).current;
  const opacityAnims = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const dealIdRef    = useRef<string | null>(null);

  useEffect(() => {
    // Only animate on fresh deal (3 cards, new first-card ID)
    if (hand.length !== 3) return;
    const dealId = hand[0].id;
    if (dealId === dealIdRef.current) return;
    dealIdRef.current = dealId;

    slideAnims.forEach(a => a.setValue(120));
    opacityAnims.forEach(a => a.setValue(0));

    Animated.stagger(90, [0, 1, 2].map(i =>
      Animated.parallel([
        Animated.spring(slideAnims[i], { toValue: 0, useNativeDriver: true, friction: 7, tension: 80 }),
        Animated.timing(opacityAnims[i], { toValue: 1, duration: 220, useNativeDriver: true }),
      ])
    )).start();
  }, [hand.length, hand[0]?.id]);

  return (
    <View style={styles.playerArea}>
      <View style={styles.handRow}>
        {hand.map((card, i) => (
          <Animated.View
            key={card.id}
            style={{
              marginHorizontal: 4,
              transform: [{ translateY: slideAnims[i] }],
              opacity: opacityAnims[i],
            }}
          >
            <CardComponent
              card={card}
              faceUp
              size="large"
              onPress={canPlay ? () => onPlay(i) : undefined}
              disabled={!canPlay}
              highlighted={canPlay}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  opponentArea: {
    alignItems: 'center',
    paddingTop: SPACING.md,
    minHeight: 110,
  },
  playerArea: {
    alignItems: 'center',
    paddingBottom: SPACING.md,
  },
  handRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  table: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    backgroundColor: COLORS.felt,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderWidth: 3,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  slot: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  slotLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  emptySlot: {
    width: 80,
    height: 116,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.feltDark,
    borderStyle: 'dashed',
  },
  divider: {
    width: 1,
    height: 80,
    backgroundColor: COLORS.border,
  },
  thinkingLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: SPACING.xs,
  },
  winnerGlow: {
    shadowColor: COLORS.warning,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
    shadowOpacity: 0.8,
    elevation: 8,
  },
});
