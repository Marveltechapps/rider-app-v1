/**
 * Device detection utilities
 * Detects device type, orientation, and foldable state
 */

import * as Device from 'expo-device';
import { Platform, useWindowDimensions } from 'react-native';
import { getDeviceType, DeviceType } from './responsive';

/**
 * Device information interface
 */
export interface DeviceInfo {
  type: DeviceType;
  isTablet: boolean;
  isPhone: boolean;
  isFoldable: boolean;
  isPhysicalDevice: boolean;
  brand: string | null;
  modelName: string | null;
  osName: string;
  osVersion: string | null;
  screenWidth: number;
  screenHeight: number;
  isLandscape: boolean;
}

/**
 * Get comprehensive device information
 */
export function getDeviceInfo(width: number, height: number): DeviceInfo {
  const deviceType = getDeviceType(width);
  const isLandscape = width > height;

  // Detect foldable devices (heuristic based on screen dimensions)
  // Foldables typically have unusual aspect ratios or very large screens
  const isFoldable =
    (width >= 600 && height >= 800 && (width / height < 0.7 || width / height > 1.4)) ||
    (width >= 800 && height >= 600 && (width / height < 0.7 || width / height > 1.4));

  return {
    type: deviceType,
    isTablet: deviceType === 'tablet' || deviceType === 'desktop',
    isPhone: deviceType === 'phone',
    isFoldable,
    isPhysicalDevice: Device.isDevice,
    brand: Device.brand,
    modelName: Device.modelName,
    osName: Platform.OS,
    osVersion: Platform.Version.toString(),
    screenWidth: width,
    screenHeight: height,
    isLandscape,
  };
}

/**
 * Hook to get device information
 */
export function useDeviceInfo(): DeviceInfo {
  const { width, height } = useWindowDimensions();
  return getDeviceInfo(width, height);
}

/**
 * Check if device supports split-screen layouts
 */
export function supportsSplitScreen(width: number): boolean {
  return width >= 768; // Tablets and larger
}

/**
 * Get optimal navigation type based on device
 */
export type NavigationType = 'tabs' | 'drawer' | 'stack';

export function getOptimalNavigation(width: number): NavigationType {
  if (width >= 768) {
    return 'drawer'; // Tablets use drawer navigation
  }
  return 'tabs'; // Phones use tab navigation
}

/**
 * Get optimal layout for device
 */
export interface LayoutConfig {
  columns: number;
  navigation: NavigationType;
  showSidebar: boolean;
  cardSize: 'small' | 'medium' | 'large';
}

export function getLayoutConfig(width: number, height: number): LayoutConfig {
  const isTablet = width >= 768;
  const isLandscape = width > height;

  return {
    columns: isTablet ? (isLandscape ? 3 : 2) : 1,
    navigation: getOptimalNavigation(width),
    showSidebar: isTablet && isLandscape,
    cardSize: isTablet ? 'large' : 'medium',
  };
}

/**
 * Hook to get layout configuration
 */
export function useLayoutConfig(): LayoutConfig {
  const { width, height } = useWindowDimensions();
  return getLayoutConfig(width, height);
}

/**
 * Detect if device is in multi-window mode (Android)
 */
export function isMultiWindowMode(): boolean {
  // This would require additional native modules to detect properly
  // For now, return false as a placeholder
  return false;
}

/**
 * Get safe area insets for foldable devices
 */
export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export function getFoldableSafeArea(
  width: number,
  height: number
): SafeAreaInsets {
  // Foldables may have different safe areas
  // This is a simplified implementation
  const isFoldable = getDeviceInfo(width, height).isFoldable;

  if (isFoldable) {
    return {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    };
  }

  // Default safe area
  return {
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  };
}

