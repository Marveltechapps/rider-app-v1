/**
 * Modern design effects: glassmorphism and neumorphism
 * Provides utilities for creating depth and clarity
 */

import { ViewStyle } from 'react-native';
import { Colors } from './colors';

/**
 * Glassmorphism effect styles
 * Creates a frosted glass appearance with blur and transparency
 */
export function createGlassmorphism(
  colors: Colors,
  isDark: boolean,
  intensity: 'light' | 'medium' | 'heavy' = 'medium'
): ViewStyle {
  const configs = {
    light: {
      backgroundColor: isDark
        ? 'rgba(31, 41, 55, 0.3)'
        : 'rgba(255, 255, 255, 0.3)',
      borderWidth: 1,
      borderColor: isDark
        ? 'rgba(255, 255, 255, 0.1)'
        : 'rgba(255, 255, 255, 0.5)',
    },
    medium: {
      backgroundColor: isDark
        ? 'rgba(31, 41, 55, 0.5)'
        : 'rgba(255, 255, 255, 0.5)',
      borderWidth: 1,
      borderColor: isDark
        ? 'rgba(255, 255, 255, 0.15)'
        : 'rgba(255, 255, 255, 0.7)',
    },
    heavy: {
      backgroundColor: isDark
        ? 'rgba(31, 41, 55, 0.7)'
        : 'rgba(255, 255, 255, 0.7)',
      borderWidth: 1.5,
      borderColor: isDark
        ? 'rgba(255, 255, 255, 0.2)'
        : 'rgba(255, 255, 255, 0.9)',
    },
  };

  const config = configs[intensity];

  return {
    ...config,
    // Note: Backdrop blur requires react-native-blur or similar library
    // For now, we use opacity and borders to simulate the effect
    overflow: 'hidden' as const,
  };
}

/**
 * Neumorphism effect styles
 * Creates soft, extruded appearance with subtle shadows
 */
export function createNeumorphism(
  colors: Colors,
  isDark: boolean,
  variant: 'flat' | 'pressed' | 'raised' = 'flat',
  size: 'small' | 'medium' | 'large' = 'medium'
): ViewStyle {
  const baseColor = isDark ? colors.background.secondary : colors.background.secondary;

  const shadowConfigs = {
    small: {
      shadowOffset: { width: 2, height: 2 },
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowOffset: { width: 4, height: 4 },
      shadowRadius: 8,
      elevation: 4,
    },
    large: {
      shadowOffset: { width: 6, height: 6 },
      shadowRadius: 12,
      elevation: 6,
    },
  };

  const shadowConfig = shadowConfigs[size];

  if (variant === 'flat') {
    return {
      backgroundColor: baseColor,
      shadowColor: isDark ? '#000000' : '#FFFFFF',
      shadowOpacity: isDark ? 0.3 : 0.5,
      ...shadowConfig,
    };
  } else if (variant === 'pressed') {
    return {
      backgroundColor: baseColor,
      shadowColor: isDark ? '#FFFFFF' : '#000000',
      shadowOpacity: isDark ? 0.1 : 0.2,
      shadowOffset: {
        width: -shadowConfig.shadowOffset.width,
        height: -shadowConfig.shadowOffset.height,
      },
      shadowRadius: shadowConfig.shadowRadius,
      elevation: shadowConfig.elevation,
    };
  } else {
    // raised
    return {
      backgroundColor: baseColor,
      shadowColor: isDark ? '#000000' : '#000000',
      shadowOpacity: isDark ? 0.4 : 0.15,
      ...shadowConfig,
    };
  }
}

/**
 * Gradient utilities
 */
export function createGradient(
  colors: string[],
  direction: 'horizontal' | 'vertical' | 'diagonal' = 'vertical'
): { colors: string[]; start?: { x: number; y: number }; end?: { x: number; y: number } } {
  const directions = {
    horizontal: { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } },
    vertical: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } },
    diagonal: { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
  };

  return {
    colors,
    ...directions[direction],
  };
}

/**
 * Backdrop blur effect (requires react-native-blur)
 * Returns style configuration for blur component
 */
export function createBackdropBlur(intensity: number = 10): {
  blurType: 'light' | 'dark' | 'xlight';
  blurAmount: number;
} {
  return {
    blurType: 'light',
    blurAmount: intensity,
  };
}

/**
 * Elevation-based shadow system
 * Creates consistent depth hierarchy
 */
export function createElevation(
  level: 0 | 1 | 2 | 3 | 4 | 5,
  isDark: boolean
): ViewStyle {
  const elevations = {
    0: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    1: {
      shadowColor: isDark ? '#000000' : '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0.3 : 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    2: {
      shadowColor: isDark ? '#000000' : '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.35 : 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    3: {
      shadowColor: isDark ? '#000000' : '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.4 : 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    4: {
      shadowColor: isDark ? '#000000' : '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.45 : 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
    5: {
      shadowColor: isDark ? '#000000' : '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: isDark ? 0.5 : 0.25,
      shadowRadius: 24,
      elevation: 12,
    },
  };

  return elevations[level];
}

