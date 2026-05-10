import * as Haptics from 'expo-haptics';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Action, GamePhase } from '../../engine/types';
import { COLORS, RADIUS, SPACING } from '../../utils/constants';

interface ActionButtonsProps {
  phase: GamePhase;
  validActions: Action[];
  onTruco: () => void;
  onEnvido: (type: 'envido' | 'real_envido' | 'falta_envido') => void;
  onAccept: () => void;
  onDecline: () => void;
  onRaise: () => void;
  disabled?: boolean;
}

type IconSet = 'ionicons' | 'mci';

interface BtnConfig {
  label: string;
  color: string;
  onPress: () => void;
  haptic?: 'light' | 'medium' | 'heavy';
  iconName: string;
  iconSet?: IconSet;
}

export function ActionButtons({
  phase,
  validActions,
  onTruco,
  onEnvido,
  onAccept,
  onDecline,
  onRaise,
  disabled,
}: ActionButtonsProps) {
  const has = (type: Action['type']) => validActions.some(a => a.type === type);

  const press = (fn: () => void, haptic: 'light' | 'medium' | 'heavy' = 'medium') => () => {
    Haptics.impactAsync(
      haptic === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy
        : haptic === 'medium' ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light
    );
    fn();
  };

  if (phase === 'TRUCO_RESPONSE' || phase === 'ENVIDO_RESPONSE') {
    const buttons: BtnConfig[] = [
      { label: 'Aceitar',   color: COLORS.success, onPress: press(onAccept),           haptic: 'medium', iconName: 'checkmark',  iconSet: 'ionicons' },
      { label: 'Recusar',   color: COLORS.danger,  onPress: press(onDecline),           haptic: 'light',  iconName: 'close',      iconSet: 'ionicons' },
    ];
    if (has('RAISE')) {
      buttons.push({ label: 'Aumentar', color: COLORS.warning, onPress: press(onRaise, 'heavy'), haptic: 'heavy', iconName: 'arrow-up', iconSet: 'ionicons' });
    }
    return <ButtonRow buttons={buttons} disabled={disabled} />;
  }

  const buttons: BtnConfig[] = [];

  if (has('CALL_TRUCO')) {
    buttons.push({ label: 'Truco!',      color: COLORS.primary, onPress: press(onTruco, 'heavy'), haptic: 'heavy', iconName: 'sword-cross',    iconSet: 'mci' });
  }
  if (has('CALL_RETRUCO')) {
    buttons.push({ label: 'Retruco!',    color: COLORS.primary, onPress: press(onTruco, 'heavy'), iconName: 'sword-cross',    iconSet: 'mci' });
  }
  if (has('CALL_VALE_QUATRO')) {
    buttons.push({ label: 'Vale 4!',     color: COLORS.primary, onPress: press(onTruco, 'heavy'), iconName: 'sword-cross',    iconSet: 'mci' });
  }
  if (has('CALL_VALE_SEIS')) {
    buttons.push({ label: 'Vale 6!',     color: COLORS.primary, onPress: press(onTruco, 'heavy'), iconName: 'sword-cross',    iconSet: 'mci' });
  }

  if (has('CALL_ENVIDO')) {
    buttons.push({ label: 'Envido',       color: COLORS.success, onPress: press(() => onEnvido('envido'),        'heavy'), iconName: 'cash',     iconSet: 'ionicons' });
  }
  if (has('CALL_REAL_ENVIDO')) {
    buttons.push({ label: 'Real Envido',  color: COLORS.success, onPress: press(() => onEnvido('real_envido'),   'heavy'), iconName: 'cash',     iconSet: 'ionicons' });
  }
  if (has('CALL_FALTA_ENVIDO')) {
    buttons.push({ label: 'Falta Envido', color: COLORS.success, onPress: press(() => onEnvido('falta_envido'),  'heavy'), iconName: 'cash',     iconSet: 'ionicons' });
  }

  if (buttons.length === 0) return null;

  return <ButtonRow buttons={buttons} disabled={disabled} />;
}

function ButtonRow({ buttons, disabled }: { buttons: BtnConfig[]; disabled?: boolean }) {
  return (
    <View style={styles.row}>
      {buttons.map(btn => {
        const IconComp = btn.iconSet === 'mci' ? MaterialCommunityIcons : Ionicons;
        return (
          <Pressable
            key={btn.label}
            onPress={btn.onPress}
            disabled={disabled}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: btn.color },
              pressed && styles.pressed,
              disabled && styles.disabledBtn,
            ]}
          >
            <View style={styles.btnContent}>
              <IconComp name={btn.iconName as any} size={15} color="#fff" />
              <Text style={styles.buttonText}>{btn.label}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  button: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    minWidth: 90,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
  disabledBtn: {
    opacity: 0.4,
  },
});
