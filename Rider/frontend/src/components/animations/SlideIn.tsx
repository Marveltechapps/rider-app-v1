import React, { useEffect } from 'react';
import { ViewProps } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface SlideInProps extends ViewProps {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'top' | 'bottom';
  duration?: number;
  delay?: number;
  distance?: number;
  style?: any;
}

export const SlideIn: React.FC<SlideInProps> = ({
  children,
  direction = 'bottom',
  duration = 400,
  delay = 0,
  distance = 50,
  style,
  ...props
}) => {
  const translateX = useSharedValue(
    direction === 'left' ? -distance : direction === 'right' ? distance : 0
  );
  const translateY = useSharedValue(
    direction === 'top' ? -distance : direction === 'bottom' ? distance : 0
  );
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateX.value = withSpring(0, {
      damping: 20,
      stiffness: 90,
    });
    translateY.value = withSpring(0, {
      damping: 20,
      stiffness: 90,
    });
    opacity.value = withTiming(1, {
      duration,
      delay,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[animatedStyle, style]} {...props}>
      {children}
    </Animated.View>
  );
};

