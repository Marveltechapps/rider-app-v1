import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Line, Circle, Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface DataPoint {
  date: string;
  amount: number;
}

interface InteractiveChartProps {
  data: DataPoint[];
  width?: number;
  height?: number;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const InteractiveChart: React.FC<InteractiveChartProps> = ({
  data,
  width = SCREEN_WIDTH - 64,
  height = 200,
}) => {
  const { colors } = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: 1500,
      easing: Easing.out(Easing.cubic),
    });
  }, [data]);

  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={[styles.noData, { color: colors.text.secondary }]}>
          No data available
        </Text>
      </View>
    );
  }

  const maxAmount = Math.max(...data.map((d) => d.amount), 1);
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const stepX = chartWidth / (data.length - 1 || 1);

  // Generate path for line chart
  const pathData = data
    .map((point, index) => {
      const x = padding + index * stepX;
      const y = padding + chartHeight - (point.amount / maxAmount) * chartHeight;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  const animatedPathProps = useAnimatedProps(() => ({
    strokeDashoffset: (1 - progress.value) * chartWidth,
  }));

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padding + chartHeight * (1 - ratio);
          return (
            <Line
              key={ratio}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke={colors.border.light}
              strokeWidth="1"
              opacity="0.3"
            />
          );
        })}

        {/* Line chart */}
        <AnimatedPath
          d={pathData}
          stroke={colors.primary[600]}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={chartWidth}
          animatedProps={animatedPathProps}
        />

        {/* Data points */}
        {data.map((point, index) => {
          const x = padding + index * stepX;
          const y = padding + chartHeight - (point.amount / maxAmount) * chartHeight;

          return (
            <AnimatedCircle
              key={index}
              cx={x}
              cy={y}
              r="5"
              fill={colors.primary[600]}
              animatedProps={useAnimatedProps(() => ({
                opacity: progress.value,
              }))}
            />
          );
        })}
      </Svg>

      {/* Labels */}
      <View style={styles.labels}>
        {data.map((point, index) => {
          const x = (padding + index * stepX) - 20;
          return (
            <Text
              key={index}
              style={[
                styles.label,
                { left: x, color: colors.text.tertiary },
              ]}
            >
              {new Date(point.date).toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginVertical: 16,
  },
  noData: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 80,
  },
  labels: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
  },
  label: {
    position: 'absolute',
    fontSize: 10,
    width: 40,
    textAlign: 'center',
  },
});

