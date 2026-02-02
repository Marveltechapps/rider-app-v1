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

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
  variant?: 'pulse' | 'shimmer' | 'wave';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
  variant = 'shimmer',
}) => {
  const { colors, isDark } = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, {
        duration: durations.hero,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    if (variant === 'pulse') {
      const opacity = interpolate(
        shimmer.value,
        [0, 0.5, 1],
        [0.3, 0.7, 0.3],
        Extrapolate.CLAMP
      );
      return { opacity };
    } else if (variant === 'shimmer') {
      const translateX = interpolate(
        shimmer.value,
        [0, 1],
        [-SCREEN_WIDTH, SCREEN_WIDTH],
        Extrapolate.CLAMP
      );
      return {
        transform: [{ translateX }],
      };
    } else {
      // wave variant
      const opacity = interpolate(
        shimmer.value,
        [0, 0.5, 1],
        [0.4, 0.8, 0.4],
        Extrapolate.CLAMP
      );
      return { opacity };
    }
  });

  const baseColor = isDark ? colors.gray[700] : colors.gray[200];
  const highlightColor = isDark ? colors.gray[600] : colors.gray[100];

  if (variant === 'shimmer') {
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
              backgroundColor: highlightColor,
              width: SCREEN_WIDTH,
              opacity: 0.5,
            },
            animatedStyle,
          ]}
        />
      </View>
    );
  }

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
            backgroundColor: highlightColor,
            borderRadius,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
};

export const SkeletonCard: React.FC<{ variant?: 'pulse' | 'shimmer' | 'wave' }> = ({
  variant = 'shimmer',
}) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.card, { backgroundColor: colors.surface.default }]}>
      <View style={styles.header}>
        <Skeleton width={120} height={16} variant={variant} />
        <Skeleton width={80} height={24} borderRadius={12} variant={variant} />
      </View>
      <Skeleton width="100%" height={14} style={{ marginBottom: 8 }} variant={variant} />
      <Skeleton width="70%" height={14} variant={variant} />
      <View style={styles.footer}>
        <Skeleton width={60} height={14} variant={variant} />
        <Skeleton width={80} height={18} variant={variant} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
});

