import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameHistory, getHistory } from '../services/storage';
import { COLORS, RADIUS, SPACING } from '../utils/constants';

interface HistoryScreenProps {
  onBack: () => void;
}

export function HistoryScreen({ onBack }: HistoryScreenProps) {
  const [history, setHistory] = useState<GameHistory | null>(null);

  const load = useCallback(async () => {
    setHistory(await getHistory());
  }, []);

  useEffect(() => { load(); }, []);

  const stats = history?.stats;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack}>
          <Text style={styles.back}>← Voltar</Text>
        </Pressable>
        <Text style={styles.title}>Histórico</Text>
      </View>

      {stats && stats.totalGames > 0 && (
        <View style={styles.statsGrid}>
          <StatCell label="Partidas" value={stats.totalGames} />
          <StatCell label="Vitórias" value={stats.wins} color={COLORS.success} />
          <StatCell label="Derrotas" value={stats.losses} color={COLORS.danger} />
          <StatCell label="Win Rate" value={`${Math.round(stats.winRate * 100)}%`} color={COLORS.primary} />
          <StatCell label="Sequência" value={stats.currentStreak} />
          <StatCell label="Recorde" value={stats.longestWinStreak} color={COLORS.warning} />
        </View>
      )}

      <FlatList
        data={history?.games ?? []}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhuma partida jogada ainda.</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.row, item.winner === 'player' ? styles.win : styles.loss]}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowResult}>
                {item.winner === 'player' ? '✓ Vitória' : '✗ Derrota'}
              </Text>
              <Text style={styles.rowDate}>
                {new Date(item.date).toLocaleDateString('pt-BR', {
                  day: '2-digit', month: '2-digit', year: '2-digit',
                  hour: '2-digit', minute: '2-digit',
                })}
              </Text>
            </View>
            <Text style={styles.rowScore}>
              {item.playerScore} × {item.opponentScore}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function StatCell({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <View style={styles.statCell}>
      <Text style={[styles.statValue, color ? { color } : {}]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  back: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  title: { color: COLORS.text, fontSize: 28, fontWeight: '800' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 2,
  },
  statCell: {
    width: '33%',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  statValue: { color: COLORS.text, fontSize: 28, fontWeight: '800' },
  statLabel: { color: COLORS.textMuted, fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
  list: { paddingHorizontal: SPACING.md, gap: SPACING.sm },
  empty: { color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.xxl, fontSize: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderLeftWidth: 3,
  },
  win: { borderLeftColor: COLORS.success },
  loss: { borderLeftColor: COLORS.danger },
  rowLeft: { gap: 2 },
  rowResult: { color: COLORS.text, fontSize: 15, fontWeight: '700' },
  rowDate: { color: COLORS.textMuted, fontSize: 12 },
  rowScore: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
});
