/**
 * SwipeableCard component
 * Card that can be swiped left/right with actions
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector } from 'react-native-gesture-handler';
import { createSwipeGesture } from '../../utils/gestures';
import { springConfigs } from '../../theme/animations';
import { useTheme } from '../../theme/ThemeContext';
import { Card } from '../Card';

interface SwipeableCardProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  leftAction?: React.ReactNode;
  rightAction?: React.ReactNode;
  style?: ViewStyle;
}

export const SwipeableCard: React.FC<SwipeableCardProps> = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftAction,
  rightAction,
  style,
}) => {
  const { colors } = useTheme();
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const handleSwipeLeft = () => {
    translateX.value = withSpring(-1000, springConfigs.stiff);
    opacity.value = withSpring(0, springConfigs.stiff);
    onSwipeLeft?.();
  };

  const handleSwipeRight = () => {
    translateX.value = withSpring(1000, springConfigs.stiff);
    opacity.value = withSpring(0, springConfigs.stiff);
    onSwipeRight?.();
  };

  const gesture = createSwipeGesture(handleSwipeLeft, handleSwipeRight);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.container, animatedStyle, style]}>
        {leftAction && (
          <View style={[styles.action, styles.leftAction]}>{leftAction}</View>
        )}
        {rightAction && (
          <View style={[styles.action, styles.rightAction]}>{rightAction}</View>
        )}
        <Card style={styles.card}>{children}</Card>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  card: {
    zIndex: 1,
  },
  action: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  leftAction: {
    left: 0,
  },
  rightAction: {
    right: 0,
  },
});

