/**
 * Responsive Container component
 * Provides consistent max-width and padding across screen sizes
 */

import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

interface ContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
  padding?: keyof typeof spacing;
  maxWidth?: number | '100%';
}

export const Container: React.FC<ContainerProps> = ({
  children,
  style,
  fullWidth = false,
  padding: paddingKey = 'md',
  maxWidth: customMaxWidth,
}) => {
  const { containerMaxWidth, width } = useResponsive();
  const { colors } = useTheme();

  const maxWidth = customMaxWidth || (fullWidth ? '100%' : containerMaxWidth);
  const padding = spacing[paddingKey];

  return (
    <View
      style={[
        styles.container,
        {
          maxWidth: typeof maxWidth === 'number' ? maxWidth : '100%',
          width: '100%',
          paddingHorizontal: padding,
          backgroundColor: colors.background.primary,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
  },
});

