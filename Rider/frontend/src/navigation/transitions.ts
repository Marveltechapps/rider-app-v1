/**
 * Screen transition animations
 * Provides utilities for smooth screen transitions, modals, and shared elements
 */

import { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing } from 'react-native-reanimated';
import { useEffect } from 'react';
import { durations, springConfigs } from '../theme/animations';

/**
 * Transition types
 */
export type TransitionType = 'slide' | 'fade' | 'scale' | 'slideFade' | 'none';

/**
 * Transition direction for slide animations
 */
export type TransitionDirection = 'left' | 'right' | 'top' | 'bottom';

/**
 * Create slide transition animation
 */
export function useSlideTransition(
  visible: boolean,
  direction: TransitionDirection = 'right',
  duration: number = durations.normal
) {
  const translateX = useSharedValue(
    direction === 'left' ? -1000 : direction === 'right' ? 1000 : 0
  );
  const translateY = useSharedValue(
    direction === 'top' ? -1000 : direction === 'bottom' ? 1000 : 0
  );
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      translateX.value = withSpring(0, springConfigs.gentle);
      translateY.value = withSpring(0, springConfigs.gentle);
      opacity.value = withTiming(1, {
        duration,
        easing: Easing.out(Easing.ease),
      });
    } else {
      translateX.value = withTiming(
        direction === 'left' ? -1000 : direction === 'right' ? 1000 : 0,
        { duration }
      );
      translateY.value = withTiming(
        direction === 'top' ? -1000 : direction === 'bottom' ? 1000 : 0,
        { duration }
      );
      opacity.value = withTiming(0, { duration });
    }
  }, [visible, direction, duration]);

  return useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));
}

/**
 * Create fade transition animation
 */
export function useFadeTransition(
  visible: boolean,
  duration: number = durations.normal
) {
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration,
      easing: Easing.out(Easing.ease),
    });
  }, [visible, duration]);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));
}

/**
 * Create scale transition animation
 */
export function useScaleTransition(
  visible: boolean,
  duration: number = durations.normal
) {
  const scale = useSharedValue(visible ? 1 : 0.8);
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, springConfigs.bouncy);
      opacity.value = withTiming(1, {
        duration,
        easing: Easing.out(Easing.ease),
      });
    } else {
      scale.value = withTiming(0.8, { duration });
      opacity.value = withTiming(0, { duration });
    }
  }, [visible, duration]);

  return useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));
}

/**
 * Create combined slide and fade transition
 */
export function useSlideFadeTransition(
  visible: boolean,
  direction: TransitionDirection = 'right',
  duration: number = durations.normal
) {
  const translateX = useSharedValue(
    direction === 'left' ? -50 : direction === 'right' ? 50 : 0
  );
  const translateY = useSharedValue(
    direction === 'top' ? -50 : direction === 'bottom' ? 50 : 0
  );
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      translateX.value = withSpring(0, springConfigs.gentle);
      translateY.value = withSpring(0, springConfigs.gentle);
      opacity.value = withTiming(1, {
        duration,
        easing: Easing.out(Easing.ease),
      });
    } else {
      translateX.value = withTiming(
        direction === 'left' ? -50 : direction === 'right' ? 50 : 0,
        { duration }
      );
      translateY.value = withTiming(
        direction === 'top' ? -50 : direction === 'bottom' ? 50 : 0,
        { duration }
      );
      opacity.value = withTiming(0, { duration });
    }
  }, [visible, direction, duration]);

  return useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));
}

/**
 * Create modal presentation animation (scale + fade from center)
 */
export function useModalTransition(visible: boolean) {
  const scale = useSharedValue(visible ? 1 : 0.9);
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, springConfigs.gentle);
      opacity.value = withTiming(1, {
        duration: durations.normal,
        easing: Easing.out(Easing.ease),
      });
    } else {
      scale.value = withTiming(0.9, { duration: durations.fast });
      opacity.value = withTiming(0, { duration: durations.fast });
    }
  }, [visible]);

  return useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));
}

/**
 * Create bottom sheet animation (slide up from bottom)
 */
export function useBottomSheetTransition(visible: boolean) {
  const translateY = useSharedValue(visible ? 0 : 1000);
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, springConfigs.bouncy);
      opacity.value = withTiming(1, {
        duration: durations.normal,
        easing: Easing.out(Easing.ease),
      });
    } else {
      translateY.value = withTiming(1000, { duration: durations.fast });
      opacity.value = withTiming(0, { duration: durations.fast });
    }
  }, [visible]);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));
}

/**
 * Create shared element transition
 * For animating elements that appear on multiple screens
 */
export function useSharedElementTransition(
  visible: boolean,
  initialPosition: { x: number; y: number; width: number; height: number },
  finalPosition: { x: number; y: number; width: number; height: number }
) {
  const x = useSharedValue(visible ? finalPosition.x : initialPosition.x);
  const y = useSharedValue(visible ? finalPosition.y : initialPosition.y);
  const width = useSharedValue(visible ? finalPosition.width : initialPosition.width);
  const height = useSharedValue(visible ? finalPosition.height : initialPosition.height);
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      x.value = withSpring(finalPosition.x, springConfigs.gentle);
      y.value = withSpring(finalPosition.y, springConfigs.gentle);
      width.value = withSpring(finalPosition.width, springConfigs.gentle);
      height.value = withSpring(finalPosition.height, springConfigs.gentle);
      opacity.value = withTiming(1, {
        duration: durations.normal,
        easing: Easing.out(Easing.ease),
      });
    } else {
      x.value = withTiming(initialPosition.x, { duration: durations.fast });
      y.value = withTiming(initialPosition.y, { duration: durations.fast });
      width.value = withTiming(initialPosition.width, { duration: durations.fast });
      height.value = withTiming(initialPosition.height, { duration: durations.fast });
      opacity.value = withTiming(0, { duration: durations.fast });
    }
  }, [visible, initialPosition, finalPosition]);

  return useAnimatedStyle(() => ({
    position: 'absolute',
    left: x.value,
    top: y.value,
    width: width.value,
    height: height.value,
    opacity: opacity.value,
  }));
}

/**
 * Get transition style based on type
 */
export function getTransitionStyle(
  type: TransitionType,
  visible: boolean,
  direction?: TransitionDirection
) {
  // This is a helper function that returns the appropriate hook
  // In practice, you would use the specific hooks directly
  switch (type) {
    case 'slide':
      return useSlideTransition(visible, direction || 'right');
    case 'fade':
      return useFadeTransition(visible);
    case 'scale':
      return useScaleTransition(visible);
    case 'slideFade':
      return useSlideFadeTransition(visible, direction || 'right');
    default:
      return useFadeTransition(visible);
  }
}

