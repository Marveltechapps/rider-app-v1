/**
 * NeumorphicCard component with neumorphism effect
 * Creates a soft, extruded appearance
 */

import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { createNeumorphism } from '../theme/effects';
import { borderRadius, spacing } from '../theme';

interface NeumorphicCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'flat' | 'pressed' | 'raised';
  size?: 'small' | 'medium' | 'large';
  borderRadius?: keyof typeof borderRadius;
  padding?: keyof typeof spacing;
}

export const NeumorphicCard: React.FC<NeumorphicCardProps> = ({
  children,
  style,
  variant = 'flat',
  size = 'medium',
  borderRadius: borderRadiusKey = 'md',
  padding: paddingKey = 'md',
}) => {
  const { colors, isDark } = useTheme();
  const neumorphicStyle = createNeumorphism(colors, isDark, variant, size);

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius: borderRadius[borderRadiusKey],
          padding: spacing[paddingKey],
        },
        neumorphicStyle,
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

