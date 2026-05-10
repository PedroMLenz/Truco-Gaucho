import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { TrucoLevel } from '../../engine/types';
import { COLORS, RADIUS, SPACING } from '../../utils/constants';

interface ScoreBoardProps {
  playerScore: number;
  opponentScore: number;
  trucoLevel: TrucoLevel;
  roundNumber: number;
}

const TRUCO_LABELS: Record<TrucoLevel, string | null> = {
  none: null,
  truco: 'TRUCO (3)',
  retruco: 'RETRUCO (6)',
  vale_quatro: 'VALE QUATRO (9)',
  vale_seis: 'VALE SEIS (12)',
};

function ScoreDigit({ value, alert }: { value: number; alert?: boolean }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevValue = useRef(value);

  useEffect(() => {
    if (prevValue.current !== value) {
      prevValue.current = value;
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.4, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1,   duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [value]);

  return (
    <Animated.Text style={[styles.scoreDigit, alert && styles.scoreAlert, { transform: [{ scale: scaleAnim }] }]}>
      {value}
    </Animated.Text>
  );
}

export function ScoreBoard({ playerScore, opponentScore, trucoLevel, roundNumber }: ScoreBoardProps) {
  const trucoLabel = TRUCO_LABELS[trucoLevel];
  const playerAlert = playerScore >= 10;
  const opponentAlert = opponentScore >= 10;

  return (
    <View style={styles.container}>
      <View style={styles.side}>
        <Text style={styles.label}>IA</Text>
        <ScoreDigit value={opponentScore} alert={opponentAlert} />
      </View>

      <View style={styles.center}>
        <Text style={styles.roundLabel}>R{roundNumber}</Text>
        {trucoLabel && (
          <View style={styles.trucoBadge}>
            <Text style={styles.trucoText}>{trucoLabel}</Text>
          </View>
        )}
        <Text style={styles.separator}>×</Text>
      </View>

      <View style={styles.side}>
        <Text style={styles.label}>VOCÊ</Text>
        <ScoreDigit value={playerScore} alert={playerAlert} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginHorizontal: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  side: {
    alignItems: 'center',
    minWidth: 60,
  },
  center: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 2,
  },
  scoreDigit: {
    color: COLORS.secondary,    // ouro
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 54,
  },
  scoreAlert: {
    color: COLORS.warning,
  },
  separator: {
    color: COLORS.textMuted,
    fontSize: 20,
    fontWeight: '300',
  },
  roundLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  trucoBadge: {
    backgroundColor: COLORS.warning,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    marginBottom: 4,
  },
  trucoText: {
    color: COLORS.cardBlack,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
