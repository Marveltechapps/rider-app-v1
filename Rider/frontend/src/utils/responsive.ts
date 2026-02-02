/**
 * Responsive utilities
 * Replaces deprecated Dimensions.get() with modern hooks and utilities
 */

import { useWindowDimensions, DimensionValue } from 'react-native';
import { breakpoints } from '../theme/layout';

/**
 * Device type detection
 */
export type DeviceType = 'phone' | 'tablet' | 'foldable' | 'desktop';

/**
 * Get device type based on screen width
 */
export function getDeviceType(width: number): DeviceType {
  if (width >= breakpoints.desktop) {
    return 'desktop';
  } else if (width >= breakpoints.tablet) {
    return 'tablet';
  } else if (width >= breakpoints.phoneLarge) {
    // Could be foldable or large phone
    return 'phone';
  }
  return 'phone';
}

/**
 * Check if device is tablet or larger
 */
export function isTabletOrLarger(width: number): boolean {
  return width >= breakpoints.tablet;
}

/**
 * Check if device is phone
 */
export function isPhone(width: number): boolean {
  return width < breakpoints.tablet;
}

/**
 * Get responsive value based on screen width
 */
export function getResponsiveValue<T>(
  width: number,
  values: {
    phone?: T;
    tablet?: T;
    desktop?: T;
  }
): T {
  if (width >= breakpoints.desktop && values.desktop !== undefined) {
    return values.desktop;
  } else if (width >= breakpoints.tablet && values.tablet !== undefined) {
    return values.tablet;
  }
  return values.phone as T;
}

/**
 * Get responsive spacing multiplier
 */
export function getResponsiveSpacing(width: number): number {
  if (width >= breakpoints.desktop) {
    return 1.25; // 25% larger on desktop
  } else if (width >= breakpoints.tablet) {
    return 1.125; // 12.5% larger on tablet
  }
  return 1; // Base size on phone
}

/**
 * Get responsive font size multiplier
 */
export function getResponsiveFontSize(width: number): number {
  if (width >= breakpoints.desktop) {
    return 1.2; // 20% larger on desktop
  } else if (width >= breakpoints.tablet) {
    return 1.1; // 10% larger on tablet
  }
  return 1; // Base size on phone
}

/**
 * Get number of columns for grid based on screen width
 */
export function getGridColumns(width: number): number {
  if (width >= breakpoints.desktop) {
    return 4;
  } else if (width >= breakpoints.tablet) {
    return 3;
  }
  return 2; // Default for phone
}

/**
 * Get container max width
 */
export function getContainerMaxWidth(width: number): number | '100%' {
  if (width >= breakpoints.desktop) {
    return 1200;
  } else if (width >= breakpoints.tablet) {
    return 768;
  }
  return '100%';
}

/**
 * Get responsive padding
 */
export function getResponsivePadding(
  width: number,
  basePadding: number
): number {
  return Math.round(basePadding * getResponsiveSpacing(width));
}

/**
 * Check if device is in landscape orientation
 */
export function isLandscape(width: number, height: number): boolean {
  return width > height;
}

/**
 * Get orientation-aware value
 */
export function getOrientationValue<T>(
  width: number,
  height: number,
  landscape: T,
  portrait: T
): T {
  return isLandscape(width, height) ? landscape : portrait;
}

