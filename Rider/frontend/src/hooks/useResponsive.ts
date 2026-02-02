/**
 * useResponsive hook
 * Provides responsive values based on window dimensions
 */

import { useWindowDimensions } from 'react-native';
import {
  getDeviceType,
  isTabletOrLarger,
  isPhone,
  getResponsiveValue,
  getResponsiveSpacing,
  getResponsiveFontSize,
  getGridColumns,
  getContainerMaxWidth,
  getResponsivePadding,
  isLandscape,
  getOrientationValue,
  DeviceType,
} from '../utils/responsive';

/**
 * Main responsive hook
 * Returns all responsive utilities based on current window dimensions
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions();

  return {
    width,
    height,
    deviceType: getDeviceType(width),
    isTablet: isTabletOrLarger(width),
    isPhone: isPhone(width),
    isLandscape: isLandscape(width, height),
    spacingMultiplier: getResponsiveSpacing(width),
    fontSizeMultiplier: getResponsiveFontSize(width),
    gridColumns: getGridColumns(width),
    containerMaxWidth: getContainerMaxWidth(width),
    getValue: <T>(values: { phone?: T; tablet?: T; desktop?: T }) =>
      getResponsiveValue(width, values),
    getOrientationValue: <T>(landscape: T, portrait: T) =>
      getOrientationValue(width, height, landscape, portrait),
    getPadding: (basePadding: number) => getResponsivePadding(width, basePadding),
  };
}

/**
 * Hook to get device type
 */
export function useDeviceType(): DeviceType {
  const { width } = useWindowDimensions();
  return getDeviceType(width);
}

/**
 * Hook to check if device is tablet or larger
 */
export function useIsTablet(): boolean {
  const { width } = useWindowDimensions();
  return isTabletOrLarger(width);
}

/**
 * Hook to get responsive value
 */
export function useResponsiveValue<T>(values: {
  phone?: T;
  tablet?: T;
  desktop?: T;
}): T {
  const { width } = useWindowDimensions();
  return getResponsiveValue(width, values);
}

/**
 * Hook to get orientation
 */
export function useOrientation() {
  const { width, height } = useWindowDimensions();
  return {
    isLandscape: isLandscape(width, height),
    isPortrait: !isLandscape(width, height),
    width,
    height,
  };
}

