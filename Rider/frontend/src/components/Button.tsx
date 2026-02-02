import React, { useCallback } from "react";
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Platform,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { spacing, borderRadius } from "../theme";
import { typography, springConfigs } from "../theme";
import { Icon } from "./Icon";
import type { IconSymbol } from "../theme/iconography";
import { useTheme } from "../theme/ThemeContext";
import { haptics } from "../utils/haptics";
import { makeAccessibleButton } from "../theme/accessibility";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: IconSymbol;
  iconPosition?: "left" | "right";
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  icon,
  iconPosition = "left",
  accessibilityLabel,
  accessibilityHint,
}) => {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;
  
  const a11yProps = makeAccessibleButton(
    accessibilityLabel || title,
    accessibilityHint || (loading ? "Button is loading" : undefined)
  );

  // Animation values
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const rippleScale = useSharedValue(0);
  const rippleOpacity = useSharedValue(0);

  // Handle press with haptic feedback
  const handlePress = useCallback(() => {
    if (isDisabled) return;
    
    // Haptic feedback
    haptics.medium();
    
    // Execute onPress
    onPress();
  }, [onPress, isDisabled]);

  // Gesture handlers
  const tapGesture = Gesture.Tap()
    .enabled(!isDisabled)
    .onBegin(() => {
      scale.value = withSpring(0.96, springConfigs.stiff);
      rippleScale.value = 0;
      rippleOpacity.value = 0.3;
    })
    .onFinalize(() => {
      scale.value = withSpring(1, springConfigs.default);
      rippleScale.value = withTiming(2, { duration: 300 });
      rippleOpacity.value = withTiming(0, { duration: 300 });
      runOnJS(handlePress)();
    });

  // Animated styles
  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: isDisabled ? 0.5 : opacity.value,
  }));

  const animatedRippleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rippleScale.value }],
    opacity: rippleOpacity.value,
  }));

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: borderRadius.md,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
    };

    const sizeStyles: Record<ButtonSize, ViewStyle> = {
      sm: {
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        minHeight: 36,
      },
      md: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        minHeight: 48,
      },
      lg: {
        paddingVertical: spacing.md + 4,
        paddingHorizontal: spacing.xl,
        minHeight: 56,
      },
    };

    const variantStyles: Record<ButtonVariant, ViewStyle> = {
      primary: {
        backgroundColor: colors.primary[600],
        shadowColor: colors.overlay.dark,
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 8 },
        shadowRadius: 16,
        elevation: 3,
      },
      secondary: {
        backgroundColor: colors.gray[100],
      },
      outline: {
        backgroundColor: "transparent",
        borderWidth: 1.5,
        borderColor: colors.primary[600],
      },
      ghost: {
        backgroundColor: "transparent",
      },
      danger: {
        backgroundColor: colors.error[600],
      },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...(fullWidth && { width: "100%" }),
      ...(isDisabled && { opacity: 0.5 }),
    };
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      ...typography.bodyBold,
    };

    const variantTextStyles: Record<ButtonVariant, TextStyle> = {
      primary: {
        color: colors.text.inverse,
      },
      secondary: {
        color: colors.text.primary,
      },
      outline: {
        color: colors.primary[600],
      },
      ghost: {
        color: colors.primary[600],
      },
      danger: {
        color: colors.text.inverse,
      },
    };

    return {
      ...baseStyle,
      ...variantTextStyles[variant],
    };
  };

  const baseStyle = getButtonStyle();

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[
          baseStyle,
          animatedButtonStyle,
          style,
          styles.container,
        ]}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={a11yProps.accessibilityLabel}
        accessibilityHint={a11yProps.accessibilityHint}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        {/* Ripple effect */}
        {Platform.OS === 'android' && (
          <Animated.View
            style={[
              styles.ripple,
              {
                backgroundColor: variant === "primary" || variant === "danger"
                  ? colors.text.inverse
                  : colors.primary[600],
              },
              animatedRippleStyle,
            ]}
          />
        )}
        
        {loading ? (
          <ActivityIndicator
            size="small"
            color={
              variant === "primary" || variant === "danger"
                ? colors.text.inverse
                : colors.primary[600]
            }
          />
        ) : (
          <>
            {icon && iconPosition === "left" && (
              <Icon
                name={icon}
                size={18}
                color={getTextStyle().color}
                style={styles.iconLeft}
              />
            )}
            <Text style={[getTextStyle(), textStyle]} allowFontScaling={true}>{title}</Text>
            {icon && iconPosition === "right" && (
              <Icon
                name={icon}
                size={18}
                color={getTextStyle().color}
                style={styles.iconRight}
              />
            )}
          </>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  ripple: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: borderRadius.md,
    opacity: 0,
  },
  iconLeft: {
    marginRight: spacing.xs,
  },
  iconRight: {
    marginLeft: spacing.xs,
  },
});

