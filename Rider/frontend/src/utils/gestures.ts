/**
 * Gesture utilities
 * Provides common gesture patterns and helpers
 */

import { Gesture } from 'react-native-gesture-handler';
import { SharedValue, runOnJS } from 'react-native-reanimated';
import { haptics } from './haptics';

/**
 * Create swipe gesture
 */
export function createSwipeGesture(
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  onSwipeUp?: () => void,
  onSwipeDown?: () => void,
  threshold: number = 50
) {
  return Gesture.Pan()
    .onEnd((event) => {
      const { translationX, translationY, velocityX, velocityY } = event;

      // Determine swipe direction based on translation and velocity
      if (Math.abs(translationX) > Math.abs(translationY)) {
        // Horizontal swipe
        if (translationX > threshold || velocityX > 500) {
          onSwipeRight && runOnJS(onSwipeRight)();
          runOnJS(haptics.light)();
        } else if (translationX < -threshold || velocityX < -500) {
          onSwipeLeft && runOnJS(onSwipeLeft)();
          runOnJS(haptics.light)();
        }
      } else {
        // Vertical swipe
        if (translationY > threshold || velocityY > 500) {
          onSwipeDown && runOnJS(onSwipeDown)();
          runOnJS(haptics.light)();
        } else if (translationY < -threshold || velocityY < -500) {
          onSwipeUp && runOnJS(onSwipeUp)();
          runOnJS(haptics.light)();
        }
      }
    });
}

/**
 * Create pull-to-dismiss gesture
 */
export function createPullToDismissGesture(
  translateY: SharedValue<number>,
  onDismiss: () => void,
  threshold: number = 100
) {
  return Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > threshold || event.velocityY > 500) {
        translateY.value = 1000; // Move off screen
        runOnJS(onDismiss)();
        runOnJS(haptics.medium)();
      } else {
        translateY.value = 0; // Spring back
      }
    });
}

/**
 * Create drag-to-reorder gesture
 */
export function createDragToReorderGesture(
  translateX: SharedValue<number>,
  translateY: SharedValue<number>,
  onDragStart?: () => void,
  onDragEnd?: () => void
) {
  return Gesture.Pan()
    .onBegin(() => {
      runOnJS(haptics.medium)();
      onDragStart && runOnJS(onDragStart)();
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd(() => {
      onDragEnd && runOnJS(onDragEnd)();
    });
}

/**
 * Create pinch-to-zoom gesture
 */
export function createPinchToZoomGesture(
  scale: SharedValue<number>,
  focalX: SharedValue<number>,
  focalY: SharedValue<number>
) {
  return Gesture.Pinch()
    .onUpdate((event) => {
      scale.value = event.scale;
      focalX.value = event.focalX;
      focalY.value = event.focalY;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = 1; // Reset if zoomed out too much
      } else if (scale.value > 3) {
        scale.value = 3; // Limit max zoom
      }
      runOnJS(haptics.light)();
    });
}

/**
 * Create long-press gesture
 */
export function createLongPressGesture(
  onLongPress: () => void,
  minDuration: number = 500
) {
  return Gesture.LongPress()
    .minDuration(minDuration)
    .onStart(() => {
      runOnJS(haptics.medium)();
      runOnJS(onLongPress)();
    });
}

/**
 * Create tap gesture with haptic feedback
 */
export function createTapGesture(onTap: () => void) {
  return Gesture.Tap()
    .onEnd(() => {
      runOnJS(haptics.light)();
      runOnJS(onTap)();
    });
}

/**
 * Create double-tap gesture
 */
export function createDoubleTapGesture(onDoubleTap: () => void) {
  return Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      runOnJS(haptics.medium)();
      runOnJS(onDoubleTap)();
    });
}

