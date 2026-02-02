import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CompletionProgressProps {
  percentage: number;
  size?: number;
}

export const CompletionProgress: React.FC<CompletionProgressProps> = ({
  percentage,
  size = 140,
}) => {
  const { colors } = useTheme();
  const progress = useSharedValue(0);

  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    progress.value = withTiming(percentage, {
      duration: 1500,
      easing: Easing.out(Easing.cubic),
    });
  }, [percentage]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset =
      circumference - (progress.value / 100) * circumference;
    return {
      strokeDashoffset,
    };
  });

  const getColor = () => {
    if (percentage >= 90) return colors.success[600];
    if (percentage >= 70) return colors.primary[600];
    if (percentage >= 50) return colors.warning[600];
    return colors.error[600];
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.gray[200]}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Progress circle */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor()}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      <View style={styles.content}>
        <Text style={[styles.percentage, { color: getColor() }]}>
          {Math.round(percentage)}%
        </Text>
        <Text style={[styles.label, { color: colors.text.secondary }]}>
          Complete
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    position: 'absolute',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 32,
    fontWeight: '700',
  },
  label: {
    fontSize: 14,
    marginTop: 4,
  },
});

