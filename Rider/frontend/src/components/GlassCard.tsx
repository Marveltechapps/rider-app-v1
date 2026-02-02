/**
 * GlassCard component with glassmorphism effect
 * Creates a frosted glass appearance
 */

import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { createGlassmorphism } from '../theme/effects';
import { borderRadius, spacing } from '../theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: 'light' | 'medium' | 'heavy';
  borderRadius?: keyof typeof borderRadius;
  padding?: keyof typeof spacing;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = 'medium',
  borderRadius: borderRadiusKey = 'md',
  padding: paddingKey = 'md',
}) => {
  const { colors, isDark } = useTheme();
  const glassStyle = createGlassmorphism(colors, isDark, intensity);

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius: borderRadius[borderRadiusKey],
          padding: spacing[paddingKey],
        },
        glassStyle,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});

