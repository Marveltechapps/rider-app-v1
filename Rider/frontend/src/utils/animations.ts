/**
 * Advanced animation utilities for react-native-reanimated
 * Provides hooks and helpers for common animation patterns
 */

import { useSharedValue, useAnimatedStyle, withTiming, withSpring, withRepeat, withSequence, Easing, SharedValue } from 'react-native-reanimated';
import { durations, easings, springConfigs } from '../theme/animations';

/**
 * Create animated value with initial value
 */
export function useAnimatedValue(initialValue: number = 0) {
  return useSharedValue(initialValue);
}

/**
 * Animate value with timing
 */
export function animateValue(
  value: SharedValue<number>,
  toValue: number,
  duration: number = durations.normal,
  easing: string = easings.smooth
) {
  'worklet';
  value.value = withTiming(toValue, {
    duration,
    easing: Easing.bezier(0.4, 0, 0.2, 1), // Default smooth easing
  });
}

/**
 * Animate value with spring
 */
export function animateSpring(
  value: SharedValue<number>,
  toValue: number,
  config: keyof typeof springConfigs = 'default'
) {
  'worklet';
  value.value = withSpring(toValue, springConfigs[config]);
}

/**
 * Create fade in animation
 */
export function useFadeIn(delay: number = 0, duration: number = durations.normal) {
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    opacity.value = withTiming(1, {
      duration,
      delay,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));
}

/**
 * Create slide in animation
 */
export function useSlideIn(
  direction: 'top' | 'bottom' | 'left' | 'right' = 'bottom',
  distance: number = 50,
  delay: number = 0
) {
  const translateX = useSharedValue(direction === 'left' ? -distance : direction === 'right' ? distance : 0);
  const translateY = useSharedValue(direction === 'top' ? -distance : direction === 'bottom' ? distance : 0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    translateX.value = withSpring(0, springConfigs.gentle);
    translateY.value = withSpring(0, springConfigs.gentle);
    opacity.value = withTiming(1, {
      duration: durations.normal,
      delay,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  return useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));
}

/**
 * Create scale animation
 */
export function useScale(initialScale: number = 0.8, delay: number = 0) {
  const scale = useSharedValue(initialScale);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    scale.value = withSpring(1, springConfigs.bouncy);
    opacity.value = withTiming(1, {
      duration: durations.normal,
      delay,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  return useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));
}

/**
 * Create pulse animation
 */
export function usePulse(minScale: number = 0.95, maxScale: number = 1.05) {
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(maxScale, { duration: durations.slow / 2 }),
        withTiming(minScale, { duration: durations.slow / 2 })
      ),
      -1,
      true
    );
  }, []);

  return useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
}

/**
 * Create shake animation
 */
export function useShake(intensity: number = 10) {
  const translateX = useSharedValue(0);

  const shake = () => {
    'worklet';
    translateX.value = withSequence(
      withTiming(-intensity, { duration: durations.micro }),
      withRepeat(
        withSequence(
          withTiming(intensity * 2, { duration: durations.micro }),
          withTiming(-intensity * 2, { duration: durations.micro })
        ),
        3,
        true
      ),
      withTiming(0, { duration: durations.micro })
    );
  };

  return {
    translateX,
    shake,
    style: useAnimatedStyle(() => ({
      transform: [{ translateX: translateX.value }],
    })),
  };
}

/**
 * Create bounce animation
 */
export function useBounce() {
  const scale = useSharedValue(1);

  const bounce = () => {
    'worklet';
    scale.value = withSequence(
      withSpring(1.2, springConfigs.bouncy),
      withSpring(1, springConfigs.bouncy)
    );
  };

  return {
    scale,
    bounce,
    style: useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    })),
  };
}

/**
 * Create rotation animation
 */
export function useRotation(initialRotation: number = 0) {
  const rotation = useSharedValue(initialRotation);

  const rotate = (degrees: number) => {
    'worklet';
    rotation.value = withSpring(degrees, springConfigs.gentle);
  };

  return {
    rotation,
    rotate,
    style: useAnimatedStyle(() => ({
      transform: [{ rotate: `${rotation.value}deg` }],
    })),
  };
}

/**
 * Create stagger animation for list items
 */
export function useStagger(index: number, staggerDelay: number = 50) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  React.useEffect(() => {
    const delay = index * staggerDelay;
    opacity.value = withTiming(1, {
      duration: durations.normal,
      delay,
      easing: Easing.out(Easing.ease),
    });
    translateY.value = withSpring(0, {
      ...springConfigs.gentle,
      delay,
    });
  }, []);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
}

/**
 * Gesture-based animation helpers
 */
export function useGestureAnimation() {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);

  const reset = () => {
    'worklet';
    translateX.value = withSpring(0, springConfigs.gentle);
    translateY.value = withSpring(0, springConfigs.gentle);
    scale.value = withSpring(1, springConfigs.gentle);
  };

  return {
    translateX,
    translateY,
    scale,
    reset,
    style: useAnimatedStyle(() => ({
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
    })),
  };
}

// Import React for useEffect
import React from 'react';

