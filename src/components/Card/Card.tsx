import React, { useEffect, useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Card as CardType } from '../../engine/types';
import { CARD_BACK, getSpanishCardImage } from '../../utils/cardImages';
import { COLORS, RADIUS, SPACING } from '../../utils/constants';
import { getSuitSymbol, isRedSuit } from '../../utils/helpers';

interface CardProps {
  card: CardType;
  faceUp: boolean;
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
  disabled?: boolean;
  highlighted?: boolean;
  style?: ViewStyle;
}

const SIZES = {
  small:  { width: 44,  height: 64,  valueSize: 14, suitSize: 18 },
  medium: { width: 60,  height: 88,  valueSize: 18, suitSize: 24 },
  large:  { width: 80,  height: 116, valueSize: 22, suitSize: 32 },
};

export function CardComponent({
  card,
  faceUp,
  size = 'medium',
  onPress,
  disabled,
  highlighted,
  style,
}: CardProps) {
  const dim = SIZES[size];
  const red = isRedSuit(card.suit);
  const spanishImage = getSpanishCardImage(card);
  const useImage = card.deckType === 'spanish' && spanishImage !== null;

  const flipAnim  = useRef(new Animated.Value(faceUp ? 1 : 0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(flipAnim, {
      toValue: faceUp ? 1 : 0,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, [faceUp]);

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: highlighted ? 1.08 : 1,
      useNativeDriver: true,
      friction: 6,
    }).start();
  }, [highlighted]);

  const frontOpacity = flipAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0, 1] });
  const backOpacity  = flipAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] });
  const frontScaleX  = flipAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-1, 0, 1] });
  const backScaleX   = flipAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, -1] });

  const cardBase: ViewStyle[] = [
    styles.card,
    { width: dim.width, height: dim.height },
    ...(highlighted ? [styles.highlighted] : []),
    ...(style ? [style] : []),
  ];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      onPressIn={() => {
        if (onPress)
          Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, friction: 6 }).start();
      }}
      onPressOut={() => {
        if (onPress)
          Animated.spring(scaleAnim, {
            toValue: highlighted ? 1.08 : 1,
            useNativeDriver: true,
            friction: 6,
          }).start();
      }}
    >
      {/* Front face */}
      <Animated.View
        style={[
          cardBase,
          useImage ? styles.imageCard : styles.front,
          { opacity: frontOpacity, transform: [{ scaleX: frontScaleX }, { scale: scaleAnim }] },
        ]}
      >
        {useImage ? (
          <Image
            source={spanishImage}
            style={{ width: dim.width, height: dim.height, borderRadius: RADIUS.md }}
            resizeMode="contain"
          />
        ) : (
          <>
            <Text style={[styles.corner, { color: red ? COLORS.cardRed : COLORS.cardBlack, fontSize: dim.valueSize }]}>
              {card.value}
            </Text>
            <Text style={[styles.suitCenter, { color: red ? COLORS.cardRed : COLORS.cardBlack, fontSize: dim.suitSize }]}>
              {getSuitSymbol(card.suit)}
            </Text>
            <Text style={[styles.cornerBottom, { color: red ? COLORS.cardRed : COLORS.cardBlack, fontSize: dim.valueSize }]}>
              {card.value}
            </Text>
          </>
        )}
      </Animated.View>

      {/* Back */}
      <Animated.View
        style={[
          cardBase,
          styles.back,
          {
            opacity: backOpacity,
            transform: [{ scaleX: backScaleX }, { scale: scaleAnim }],
            position: 'absolute',
            top: 0,
            left: 0,
          },
        ]}
      >
        <Image
          source={CARD_BACK}
          style={{ width: dim.width, height: dim.height, borderRadius: RADIUS.md }}
          resizeMode="cover"
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  front: {
    backgroundColor: COLORS.cardWhite,
    padding: SPACING.xs,
  },
  imageCard: {
    backgroundColor: COLORS.cardWhite,
    padding: 0,
  },
  back: {
    backgroundColor: COLORS.surface,
  },
  corner: {
    position: 'absolute',
    top: 4,
    left: 6,
    fontWeight: '700',
  },
  cornerBottom: {
    position: 'absolute',
    bottom: 4,
    right: 6,
    fontWeight: '700',
    transform: [{ rotate: '180deg' }],
  },
  suitCenter: {
    fontWeight: '400',
  },
  highlighted: {
    borderColor: COLORS.warning,
    borderWidth: 2,
  },
});
