/**
 * Shimmer component for loading states
 * Provides smooth shimmer animation effect
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Easing,
  Extrapolate,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { durations } from '../../theme/animations';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ShimmerProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
  speed?: 'slow' | 'normal' | 'fast';
}

export const Shimmer: React.FC<ShimmerProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
  speed = 'normal',
}) => {
  const { colors, isDark } = useTheme();
  const shimmer = useSharedValue(0);

  const speedConfig = {
    slow: durations.verySlow,
    normal: durations.hero,
    fast: durations.slow,
  };

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, {
        duration: speedConfig[speed],
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, [speed]);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      shimmer.value,
      [0, 1],
      [-SCREEN_WIDTH * 2, SCREEN_WIDTH * 2],
      Extrapolate.CLAMP
    );

    return {
      transform: [{ translateX }],
    };
  });

  const baseColor = isDark ? colors.gray[700] : colors.gray[200];
  const highlightColor = isDark ? colors.gray[600] : colors.gray[100];

  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: baseColor,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            width: SCREEN_WIDTH * 2,
            backgroundColor: highlightColor,
            opacity: 0.6,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
};

/**
 * Progressive loading skeleton
 * Shows multiple shimmer elements with staggered animation
 */
interface ProgressiveSkeletonProps {
  lines?: number;
  lineHeight?: number;
  spacing?: number;
  style?: ViewStyle;
}

export const ProgressiveSkeleton: React.FC<ProgressiveSkeletonProps> = ({
  lines = 3,
  lineHeight = 16,
  spacing = 8,
  style,
}) => {
  return (
    <View style={style}>
      {Array.from({ length: lines }).map((_, index) => (
        <Shimmer
          key={index}
          width={index === lines - 1 ? '70%' : '100%'}
          height={lineHeight}
          style={{ marginBottom: index < lines - 1 ? spacing : 0 }}
        />
      ))}
    </View>
  );
};

