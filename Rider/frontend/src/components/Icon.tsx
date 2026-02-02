import React, { useEffect, useRef } from "react";
import { Animated, StyleProp, ViewStyle, AccessibilityProps } from "react-native";
import { Feather } from "@expo/vector-icons";
import { iconRegistry, IconSymbol, iconSizes, IconSize } from "../theme/iconography";
import { useTheme } from "../theme/ThemeContext";

type IconProps = {
  name: IconSymbol;
  size?: number | IconSize;
  color?: string;
  style?: StyleProp<ViewStyle>;
  animated?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
} & AccessibilityProps;

const AnimatedFeather = Animated.createAnimatedComponent(Feather);

export const Icon: React.FC<IconProps> = ({
  name,
  size = "md",
  color,
  style,
  animated = false,
  accessibilityLabel,
  accessibilityHint,
  ...accessibilityProps
}) => {
  const { colors } = useTheme();
  const iconConfig = iconRegistry[name];
  const resolvedColor = color ?? colors.text.primary;
  const resolvedSize = typeof size === "string" ? iconSizes[size] : size;
  const scale = useRef(new Animated.Value(animated ? 0.92 : 1)).current;

  useEffect(() => {
    if (!animated) {
      return;
    }

    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 5,
      tension: 120,
    }).start();
  }, [animated, scale]);

  if (!iconConfig) {
    return null;
  }

  const defaultAccessibilityLabel = accessibilityLabel ?? iconConfig.label;

  return (
    <AnimatedFeather
      name={iconConfig.name}
      size={resolvedSize}
      color={resolvedColor}
      style={[animated && { transform: [{ scale }] }, style]}
      accessibilityLabel={defaultAccessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityRole="image"
      {...accessibilityProps}
    />
  );
};


