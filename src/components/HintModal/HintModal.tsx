import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Hint, HintType } from '../../engine/hintEngine';
import { COLORS, RADIUS, SPACING } from '../../utils/constants';

interface HintModalProps {
  visible: boolean;
  hints: Hint[];
  onClose: () => void;
}

type FilterTab = 'all' | 'card' | 'strategy' | 'info';
type IconSet = 'ionicons' | 'mci';

interface TabDef {
  key: FilterTab;
  label: string;
  iconName: string;
  iconSet: IconSet;
}

const TABS: TabDef[] = [
  { key: 'all',      label: 'Tudo',       iconName: 'apps',                  iconSet: 'ionicons' },
  { key: 'card',     label: 'Cartas',     iconName: 'cards-playing-outline', iconSet: 'mci'      },
  { key: 'strategy', label: 'Estratégia', iconName: 'sword-cross',           iconSet: 'mci'      },
  { key: 'info',     label: 'Regras',     iconName: 'book-outline',          iconSet: 'ionicons' },
];

const TYPE_COLORS: Record<HintType, string> = {
  card:     COLORS.primary,
  strategy: COLORS.secondary,
  info:     COLORS.textMuted,
  warning:  COLORS.danger,
  tip:      COLORS.success,
};

const TYPE_BG: Record<HintType, string> = {
  card:     'rgba(198,40,40,0.12)',
  strategy: 'rgba(249,168,37,0.12)',
  info:     'rgba(212,164,116,0.10)',
  warning:  'rgba(183,28,28,0.12)',
  tip:      'rgba(46,125,50,0.12)',
};

function HintCard({ hint }: { hint: Hint }) {
  const [expanded, setExpanded] = useState(false);
  const color = TYPE_COLORS[hint.type];
  const bg    = TYPE_BG[hint.type];

  return (
    <Pressable
      onPress={() => setExpanded(e => !e)}
      style={[styles.card, { backgroundColor: bg, borderLeftColor: color }]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color }]}>{hint.title}</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={color}
        />
      </View>
      {expanded && (
        <Text style={styles.cardBody}>{hint.body}</Text>
      )}
    </Pressable>
  );
}

export function HintModal({ visible, hints, onClose }: HintModalProps) {
  const [tab, setTab] = useState<FilterTab>('all');

  const filtered = tab === 'all'
    ? hints
    : hints.filter(h =>
        tab === 'strategy'
          ? (h.type === 'strategy' || h.type === 'warning' || h.type === 'tip')
          : h.type === tab
      );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose} />

      <SafeAreaView style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Ionicons name="bulb-outline" size={22} color={COLORS.secondary} />
            <Text style={styles.title}>Dicas do Jogo</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={COLORS.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.subtitle}>Toque em cada dica para expandir</Text>

        {/* Tabs */}
        <View style={styles.tabs}>
          {TABS.map(t => {
            const active = tab === t.key;
            const IconComp = t.iconSet === 'mci' ? MaterialCommunityIcons : Ionicons;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key)}
                style={[styles.tab, active && styles.tabActive]}
              >
                <IconComp
                  name={t.iconName as any}
                  size={13}
                  color={active ? '#fff' : COLORS.textMuted}
                />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* List */}
        <FlatList
          data={filtered}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
          renderItem={({ item }) => <HintCard hint={item} />}
          ListEmptyComponent={
            <Text style={styles.empty}>Nenhuma dica nesta categoria.</Text>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 3,
    gap: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  list: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  card: {
    borderRadius: RADIUS.md,
    borderLeftWidth: 3,
    padding: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    marginRight: SPACING.sm,
  },
  cardBody: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
    marginTop: SPACING.sm,
  },
  empty: {
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.lg,
  },
});
