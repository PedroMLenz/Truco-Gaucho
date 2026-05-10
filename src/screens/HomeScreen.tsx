import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../context/GameContext';
import { useSettings } from '../context/SettingsContext';
import { COLORS, RADIUS, SPACING } from '../utils/constants';

interface HomeScreenProps {
  onNavigate: (screen: 'game' | 'history' | 'settings') => void;
}

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const { startNewGame, isPlaying } = useGame();
  const { settings } = useSettings();

  const handleNewGame = () => {
    startNewGame(settings.deckType);
    onNavigate('game');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.knightRow}>
          {[0, 1, 2].map(i => (
            <MaterialCommunityIcons key={i} name="chess-knight" size={28} color={COLORS.secondary} />
          ))}
        </View>
        <Text style={styles.title}>TRUCO</Text>
        <Text style={styles.subtitle}>GAÚCHO</Text>
        <View style={styles.divider} />
        <Text style={styles.tagline}>1v1 contra Inteligência Artificial</Text>
      </View>

      {/* Botões */}
      <View style={styles.buttons}>
        {isPlaying && (
          <HomeBtn label="Continuar Partida" variant="success" iconName="play" onPress={() => onNavigate('game')} />
        )}
        <HomeBtn label="Novo Jogo"      variant="primary" iconName="sword-cross" iconSet="mci" onPress={handleNewGame} />
        <HomeBtn label="Histórico"      variant="surface" iconName="time-outline"              onPress={() => onNavigate('history')} />
        <HomeBtn label="Configurações"  variant="surface" iconName="settings-outline"          onPress={() => onNavigate('settings')} />
      </View>

      <Text style={styles.footer}>Rio Grande do Sul · Tradição Gaúcha</Text>
    </SafeAreaView>
  );
}

// ─── Componentes ──────────────────────────────────────────────────────────────

type Variant = 'primary' | 'success' | 'surface';
type IconSet = 'ionicons' | 'mci';

const VARIANT_BG: Record<Variant, string> = {
  primary: COLORS.primary,
  success: COLORS.success,
  surface: COLORS.surface,
};

interface HomeBtnProps {
  label: string;
  variant: Variant;
  onPress: () => void;
  iconName: string;
  iconSet?: IconSet;
}

function HomeBtn({ label, variant, iconName, iconSet = 'ionicons', onPress }: HomeBtnProps) {
  const iconColor = variant === 'surface' ? COLORS.textMuted : '#fff';
  const textStyle = variant === 'surface' ? styles.btnTextMuted : styles.btnText;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: VARIANT_BG[variant] },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.btnContent}>
        {iconSet === 'mci'
          ? <MaterialCommunityIcons name={iconName as any} size={20} color={iconColor} />
          : <Ionicons name={iconName as any} size={20} color={iconColor} />
        }
        <Text style={textStyle}>{label}</Text>
      </View>
    </Pressable>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  knightRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  title: {
    color: COLORS.secondary,
    fontSize: 72,
    fontWeight: '900',
    letterSpacing: 8,
    lineHeight: 76,
  },
  subtitle: {
    color: COLORS.primary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 12,
    textTransform: 'uppercase',
  },
  divider: {
    width: 120,
    height: 2,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  tagline: {
    color: COLORS.textMuted,
    fontSize: 13,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  buttons: {
    gap: SPACING.sm,
  },
  btn: {
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  btnTextMuted: {
    color: COLORS.textMuted,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  footer: {
    color: COLORS.border,
    fontSize: 11,
    textAlign: 'center',
    marginTop: SPACING.md,
    letterSpacing: 1,
  },
});
