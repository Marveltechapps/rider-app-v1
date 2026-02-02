/**
 * Accessibility utilities and helpers
 */

import React from 'react';
import { AccessibilityProps, AccessibilityInfo, Platform } from 'react-native';

/**
 * Common accessibility labels for buttons
 */
export const a11yLabels = {
  // Navigation
  backButton: 'Go back',
  closeButton: 'Close',
  menuButton: 'Open menu',
  
  // Actions
  sendButton: 'Send',
  saveButton: 'Save changes',
  cancelButton: 'Cancel',
  deleteButton: 'Delete',
  editButton: 'Edit',
  
  // Orders
  acceptOrder: 'Accept order',
  rejectOrder: 'Reject order',
  markPicked: 'Mark order as picked',
  markDelivered: 'Mark order as delivered',
  
  // Navigation
  startNavigation: 'Start navigation to delivery address',
  stopNavigation: 'Stop navigation',
  callCustomer: 'Call customer',
};

/**
 * Create accessible button props
 */
export function makeAccessibleButton(
  label: string,
  hint?: string
): AccessibilityProps {
  return {
    accessible: true,
    accessibilityRole: 'button',
    accessibilityLabel: label,
    accessibilityHint: hint,
  };
}

/**
 * Create accessible link props
 */
export function makeAccessibleLink(
  label: string,
  hint?: string
): AccessibilityProps {
  return {
    accessible: true,
    accessibilityRole: 'link',
    accessibilityLabel: label,
    accessibilityHint: hint,
  };
}

/**
 * Create accessible heading props
 */
export function makeAccessibleHeading(level: 1 | 2 | 3 | 4 | 5 | 6): AccessibilityProps {
  return {
    accessible: true,
    accessibilityRole: 'header',
    accessibilityLevel: level,
  };
}

/**
 * Create accessible text input props
 */
export function makeAccessibleInput(
  label: string,
  hint?: string,
  required?: boolean
): AccessibilityProps {
  return {
    accessible: true,
    accessibilityLabel: label,
    accessibilityHint: hint,
    accessibilityRequired: required,
  };
}

/**
 * Announce to screen reader
 */
export function announceForAccessibility(message: string): void {
  if (typeof AccessibilityInfo !== 'undefined' && AccessibilityInfo.announceForAccessibility) {
    try {
      AccessibilityInfo.announceForAccessibility(message);
    } catch (error) {
      console.warn('Failed to announce for accessibility:', error);
      // Fallback for platforms that don't support it
      console.log('[A11Y Announcement]:', message);
    }
  } else {
    // Fallback for web or unsupported platforms
    console.log('[A11Y Announcement]:', message);
  }
}

/**
 * Check if high contrast is enabled
 * Uses platform-specific APIs where available
 */
export async function isHighContrastEnabled(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      // On Android, check for high contrast text setting
      // Note: This requires a native module or checking system settings
      // For now, we'll use a workaround by checking if reduce motion is enabled
      // as a proxy (not ideal, but better than nothing)
      const isReduceMotionEnabled = await AccessibilityInfo.isReduceMotionEnabled();
      
      // In a production app, you'd want to use a native module to check:
      // Settings.Secure.getInt(context.getContentResolver(), Settings.Secure.ACCESSIBILITY_HIGH_TEXT_CONTRAST_ENABLED, 0) == 1
      // For now, return false as we'll implement proper detection via native module later
      return false;
    } else if (Platform.OS === 'ios') {
      // iOS doesn't have a direct API in React Native
      // Would need a native module to check UIAccessibility.isDarkerSystemColorsEnabled
      // For now, return false
      return false;
    }
  } catch (error) {
    console.warn('Failed to check high contrast mode:', error);
  }
  return false;
}

/**
 * Hook to monitor high contrast mode changes
 * Returns current high contrast state
 */
export function useHighContrast(): boolean {
  const [isHighContrast, setIsHighContrast] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;

    const checkHighContrast = async () => {
      const enabled = await isHighContrastEnabled();
      if (mounted) {
        setIsHighContrast(enabled);
      }
    };

    checkHighContrast();

    // Check periodically for changes (every 5 seconds)
    const interval = setInterval(checkHighContrast, 5000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return isHighContrast;
}

/**
 * Get accessible color contrast
 * Re-exported from utils/accessibility for convenience
 */
export {
  getContrastRatio,
  meetsWCAGAA,
  meetsWCAGAAA,
  getAccessibleTextColor,
  getAccessibleColor as getAccessibleColorVariant,
  validateColorCombinations,
  getMinimumFontSize,
} from '../utils/accessibility';

/**
 * Minimum touch target size (44pt x 44pt for iOS, 48dp x 48dp for Android)
 */
export const MIN_TOUCH_TARGET = 44;

/**
 * Ensure view meets minimum touch target size
 */
export function ensureMinimumTouchTarget(size: number): number {
  return Math.max(size, MIN_TOUCH_TARGET);
}

