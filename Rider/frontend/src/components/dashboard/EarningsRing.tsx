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

interface EarningsRingProps {
  earnings: number;
  goal: number;
  size?: number;
}

export const EarningsRing: React.FC<EarningsRingProps> = ({
  earnings,
  goal,
  size = 160,
}) => {
  const { colors } = useTheme();
  const progress = useSharedValue(0);
  
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min((earnings / goal) * 100, 100);

  useEffect(() => {
    progress.value = withTiming(percentage, {
      duration: 1500,
      easing: Easing.out(Easing.cubic),
    });
  }, [earnings, goal]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = circumference - (progress.value / 100) * circumference;
    return {
      strokeDashoffset,
    };
  });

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
          stroke={colors.primary[600]}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      <View style={styles.content}>
        <Text style={[styles.earnings, { color: colors.primary[600] }]}>
          ₹{earnings}
        </Text>
        <Text style={[styles.goal, { color: colors.text.secondary }]}>
          of ₹{goal}
        </Text>
        <Text style={[styles.percentage, { color: colors.text.tertiary }]}>
          {Math.round(percentage)}%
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
  earnings: {
    fontSize: 28,
    fontWeight: '700',
  },
  goal: {
    fontSize: 14,
    marginTop: 4,
  },
  percentage: {
    fontSize: 12,
    marginTop: 2,
  },
});

