import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { spacing, borderRadius } from "../theme";
import { useTheme } from "../theme/ThemeContext";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: keyof typeof spacing;
  elevation?: 0 | 1 | 2 | 3;
  variant?: "default" | "muted" | "tinted" | "outlined";
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = "md",
  elevation = 1,
  variant = "default",
}) => {
  const { colors } = useTheme();

  const backgroundMap: Record<CardProps["variant"], string> = {
    default: colors.surface.default,
    muted: colors.surface.muted,
    tinted: colors.surface.tinted,
    outlined: colors.surface.default,
  };

  const borderColor =
    variant === "outlined" ? colors.border.light : "transparent";

  const shadowStyles: Record<CardProps["elevation"], ViewStyle> = {
    0: { shadowOpacity: 0, elevation: 0 },
    1: {
      shadowColor: colors.overlay.black,
      shadowOpacity: 0.05,
      shadowOffset: { width: 0, height: 4 },
      shadowRadius: 8,
      elevation: 2,
    },
    2: {
      shadowColor: colors.overlay.black,
      shadowOpacity: 0.08,
      shadowOffset: { width: 0, height: 8 },
      shadowRadius: 16,
      elevation: 4,
    },
    3: {
      shadowColor: colors.overlay.black,
      shadowOpacity: 0.12,
      shadowOffset: { width: 0, height: 12 },
      shadowRadius: 24,
      elevation: 6,
    },
  };

  return (
    <View
      style={[
        styles.card,
        {
          padding: spacing[padding],
          backgroundColor: backgroundMap[variant],
          borderColor,
        },
        shadowStyles[elevation],
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
});

