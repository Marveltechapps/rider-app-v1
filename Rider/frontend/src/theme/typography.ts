/**
 * Typography system
 * Based on 8pt grid system with type scale
 * Supports dynamic type scaling for accessibility
 */

import { Platform } from 'react-native';

export const fontFamilies = {
  regular: 'System',
  medium: 'System',
  semibold: 'System',
  bold: 'System',
  // Variable font support (when available)
  variable: Platform.select({
    ios: 'SF Pro Display',
    android: 'Roboto',
    default: 'System',
  }),
};

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  black: '900' as const,
  // Variable font weight range
  min: '100' as const,
  max: '900' as const,
};

/**
 * Dynamic type scaling multipliers for accessibility
 */
export const typeScale = {
  default: 1.0,
  small: 0.875, // 87.5%
  medium: 1.0, // 100%
  large: 1.125, // 112.5%
  extraLarge: 1.25, // 125%
  extraExtraLarge: 1.5, // 150%
  accessibility: 1.75, // 175%
};

/**
 * Get scaled font size based on accessibility preference
 */
export function getScaledFontSize(baseSize: number, scale: keyof typeof typeScale = 'default'): number {
  return Math.round(baseSize * typeScale[scale]);
}

export const typography = {
  // Display styles
  display1: {
    fontSize: 56,
    lineHeight: 64,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.5,
  },
  display2: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.5,
  },

  // Heading styles
  h1: {
    fontSize: 40,
    lineHeight: 48,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.25,
  },
  h3: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: fontWeights.bold,
    letterSpacing: 0,
  },
  h4: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0,
  },
  h5: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0,
  },
  h6: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0,
  },

  // Body styles
  body1: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeights.regular,
    letterSpacing: 0.15,
  },
  body2: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeights.regular,
    letterSpacing: 0.25,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeights.regular,
    letterSpacing: 0.15,
  },
  bodyBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.15,
  },

  // Caption & Small styles
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.regular,
    letterSpacing: 0.4,
  },
  captionBold: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.4,
  },
  small: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: fontWeights.regular,
    letterSpacing: 0.5,
  },

  // Button styles
  button: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
  buttonLarge: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.5,
  },
  buttonSmall: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.5,
  },

  // Label styles
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeights.medium,
    letterSpacing: 0.1,
  },
  labelSmall: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.medium,
    letterSpacing: 0.2,
  },

  // Overline style
  overline: {
    fontSize: 10,
    lineHeight: 16,
    fontWeight: fontWeights.semibold,
    letterSpacing: 1.5,
    textTransform: 'uppercase' as const,
  },
};

/**
 * Semantic text styles for better hierarchy
 */
export const semanticText = {
  // Headings
  heading: {
    ...typography.h4,
    fontWeight: fontWeights.bold,
  },
  subheading: {
    ...typography.h6,
    fontWeight: fontWeights.semibold,
  },
  // Body text
  body: typography.body,
  bodyEmphasis: {
    ...typography.body,
    fontWeight: fontWeights.semibold,
  },
  // Labels
  label: typography.label,
  labelEmphasis: {
    ...typography.label,
    fontWeight: fontWeights.semibold,
  },
  // Captions
  caption: typography.caption,
  captionEmphasis: typography.captionBold,
  // Links
  link: {
    ...typography.body,
    textDecorationLine: 'underline' as const,
  },
  // Code/Monospace
  code: {
    ...typography.body2,
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
  },
};

/**
 * Text truncation utilities
 */
export const textTruncate = {
  single: {
    numberOfLines: 1,
    ellipsizeMode: 'tail' as const,
  },
  two: {
    numberOfLines: 2,
    ellipsizeMode: 'tail' as const,
  },
  three: {
    numberOfLines: 3,
    ellipsizeMode: 'tail' as const,
  },
  start: {
    numberOfLines: 1,
    ellipsizeMode: 'head' as const,
  },
  middle: {
    numberOfLines: 1,
    ellipsizeMode: 'middle' as const,
  },
};

/**
 * Responsive font size system
 * Scales based on screen width
 */
export const responsiveFontSizes = {
  // Small screens (< 375px)
  small: {
    display1: 48,
    display2: 40,
    h1: 32,
    h2: 28,
    h3: 24,
    h4: 20,
    h5: 18,
    h6: 16,
    body: 14,
    body2: 12,
    caption: 11,
    small: 9,
  },
  // Medium screens (375px - 768px)
  medium: {
    display1: 56,
    display2: 48,
    h1: 40,
    h2: 32,
    h3: 28,
    h4: 24,
    h5: 20,
    h6: 18,
    body: 16,
    body2: 14,
    caption: 12,
    small: 10,
  },
  // Large screens (> 768px)
  large: {
    display1: 64,
    display2: 56,
    h1: 48,
    h2: 40,
    h3: 32,
    h4: 28,
    h5: 24,
    h6: 20,
    body: 18,
    body2: 16,
    caption: 14,
    small: 12,
  },
};

/**
 * Get responsive font size based on screen width
 */
export function getResponsiveFontSize(
  baseSize: number,
  screenWidth: number
): number {
  if (screenWidth < 375) {
    return Math.round(baseSize * 0.875); // Small screens
  } else if (screenWidth >= 768) {
    return Math.round(baseSize * 1.125); // Large screens
  }
  return baseSize; // Medium screens
}

export type Typography = typeof typography;
export type SemanticText = typeof semanticText;
export type ResponsiveFontSizes = typeof responsiveFontSizes;

