import React from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { clearHistory } from '../services/storage';
import { COLORS, RADIUS, SPACING } from '../utils/constants';

interface SettingsScreenProps {
  onBack: () => void;
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { settings, updateSettings, resetSettings } = useSettings();

  const confirmClearHistory = () => {
    Alert.alert(
      'Limpar Histórico',
      'Todos os dados de partidas e estatísticas serão apagados.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => clearHistory(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack}>
          <Text style={styles.back}>← Voltar</Text>
        </Pressable>
        <Text style={styles.title}>Configurações</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>DIFICULDADE DA IA</Text>
        <SegmentControl
          options={[
            { label: 'Fácil',  value: 'easy'   },
            { label: 'Médio',  value: 'medium' },
            { label: 'Difícil', value: 'hard'  },
          ]}
          selected={settings.difficulty}
          onChange={v => updateSettings({ difficulty: v as 'easy' | 'medium' | 'hard' })}
        />
        <Text style={styles.difficultyHint}>
          {settings.difficulty === 'easy'   && 'IA não canta truco, sem blefe, erra mais — ideal para aprender.'}
          {settings.difficulty === 'medium' && 'Comportamento equilibrado com blefe ocasional.'}
          {settings.difficulty === 'hard'   && 'IA agressiva: blefa mais, levanta truco/envido, decide rápido.'}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>BARALHO</Text>
        <SegmentControl
          options={[
            { label: 'Francês', value: 'french' },
            { label: 'Espanhol', value: 'spanish' },
          ]}
          selected={settings.deckType}
          onChange={v => updateSettings({ deckType: v as 'french' | 'spanish' })}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ANIMAÇÕES</Text>
        <SegmentControl
          options={[
            { label: 'Lento', value: 'slow' },
            { label: 'Normal', value: 'normal' },
            { label: 'Rápido', value: 'fast' },
          ]}
          selected={settings.animationSpeed}
          onChange={v => updateSettings({ animationSpeed: v as 'slow' | 'normal' | 'fast' })}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ÁUDIO</Text>
        <SwitchRow
          label="Sons"
          value={settings.soundEnabled}
          onChange={v => updateSettings({ soundEnabled: v })}
        />
        <SwitchRow
          label="Música"
          value={settings.musicEnabled}
          onChange={v => updateSettings({ musicEnabled: v })}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>JOGO</Text>
        <SwitchRow
          label="Mostrar Dicas"
          value={settings.hintsEnabled}
          onChange={v => updateSettings({ hintsEnabled: v })}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>DADOS</Text>
        <Pressable style={styles.dangerBtn} onPress={confirmClearHistory}>
          <Text style={styles.dangerText}>Limpar Histórico</Text>
        </Pressable>
        <Pressable style={styles.mutedBtn} onPress={resetSettings}>
          <Text style={styles.mutedText}>Restaurar Padrões</Text>
        </Pressable>
      </View>

      <Text style={styles.version}>Truco Gaúcho v1.0</Text>
    </SafeAreaView>
  );
}

function SegmentControl({
  options,
  selected,
  onChange,
}: {
  options: { label: string; value: string }[];
  selected: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={seg.container}>
      {options.map(o => (
        <Pressable
          key={o.value}
          style={[seg.option, o.value === selected && seg.selected]}
          onPress={() => onChange(o.value)}
        >
          <Text style={[seg.label, o.value === selected && seg.labelSelected]}>
            {o.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function SwitchRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.switchLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: COLORS.border, true: COLORS.primary }}
        thumbColor={COLORS.text}
      />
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
  section: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  switchLabel: { color: COLORS.text, fontSize: 16, fontWeight: '500' },
  dangerBtn: {
    backgroundColor: COLORS.danger,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  dangerText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  mutedBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  mutedText: { color: COLORS.textMuted, fontSize: 15, fontWeight: '600' },
  difficultyHint: {
    color: COLORS.textMuted,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: SPACING.xs,
  },
  version: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
    position: 'absolute',
    bottom: SPACING.xl,
    alignSelf: 'center',
  },
});

const seg = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 3,
    gap: 2,
  },
  option: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  selected: { backgroundColor: COLORS.primary },
  label: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  labelSelected: { color: '#fff' },
});
