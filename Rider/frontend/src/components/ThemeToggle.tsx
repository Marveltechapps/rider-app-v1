/**
 * Animated Theme Toggle Component
 * Provides smooth theme switching with animations
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { springConfigs } from '../theme/animations';
import { haptics } from '../utils/haptics';
import { Icon } from './Icon';

interface ThemeToggleProps {
  size?: number;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  size = 48,
  showLabel = false,
}) => {
  const { theme, toggleTheme, isDark } = useTheme();
  const toggleProgress = useSharedValue(isDark ? 1 : 0);

  useEffect(() => {
    toggleProgress.value = withSpring(isDark ? 1 : 0, springConfigs.gentle);
  }, [isDark]);

  const handleToggle = () => {
    haptics.medium();
    toggleTheme();
  };

  // Animated styles for the toggle switch
  const switchStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      toggleProgress.value,
      [0, 1],
      [4, size - 28],
      Extrapolate.CLAMP
    );

    const backgroundColor = isDark ? '#10B981' : '#9CA3AF';

    return {
      transform: [{ translateX }],
      backgroundColor,
    };
  });

  const containerStyle = useAnimatedStyle(() => {
    const backgroundColor = isDark ? '#1E293B' : '#E5E7EB';
    return { backgroundColor };
  });

  // Icon rotation animation
  const iconRotation = useSharedValue(isDark ? 180 : 0);
  useEffect(() => {
    iconRotation.value = withSpring(isDark ? 180 : 0, springConfigs.gentle);
  }, [isDark]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${iconRotation.value}deg` }],
  }));

  return (
    <Pressable onPress={handleToggle} style={styles.container}>
      <Animated.View
        style={[
          styles.switchContainer,
          containerStyle,
          {
            width: size,
            height: size * 0.5,
            borderRadius: size * 0.25,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.switchThumb,
            switchStyle,
            {
              width: size * 0.5 - 8,
              height: size * 0.5 - 8,
              borderRadius: (size * 0.5 - 8) / 2,
            },
          ]}
        >
          <Animated.View style={iconStyle}>
            <Icon
              name={isDark ? 'moon' : 'sun'}
              size={16}
              color={isDark ? '#FFFFFF' : '#111827'}
            />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  switchThumb: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
});

