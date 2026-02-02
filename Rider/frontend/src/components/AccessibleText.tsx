import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';

/**
 * Accessible Text component that supports font scaling
 * Wraps React Native Text with allowFontScaling enabled
 */
export const AccessibleText: React.FC<TextProps> = ({
  children,
  style,
  allowFontScaling = true,
  ...props
}) => {
  return (
    <Text
      style={style}
      allowFontScaling={allowFontScaling}
      {...props}
    >
      {children}
    </Text>
  );
};

