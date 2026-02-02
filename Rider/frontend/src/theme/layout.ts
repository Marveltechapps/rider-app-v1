/**
 * Layout utilities for consistent margins, padding, and grid adherence
 * Based on 8pt grid system
 */

import { spacing, Spacing } from './spacing';
import { ViewStyle } from 'react-native';

/**
 * Responsive breakpoints
 */
export const breakpoints = {
  phone: 0,
  phoneLarge: 375,
  tablet: 768,
  tabletLarge: 1024,
  desktop: 1280,
  desktopLarge: 1920,
};

/**
 * Container max-width constraints
 */
export const containerMaxWidth = {
  phone: '100%',
  tablet: 768,
  desktop: 1200,
  desktopLarge: 1440,
};

/**
 * Get spacing value from spacing scale
 */
export function getSpacing(key: keyof Spacing): number {
  return spacing[key];
}

/**
 * Create consistent padding style
 */
export function padding(
  all?: keyof Spacing,
  vertical?: keyof Spacing,
  horizontal?: keyof Spacing,
  top?: keyof Spacing,
  right?: keyof Spacing,
  bottom?: keyof Spacing,
  left?: keyof Spacing
): ViewStyle {
  const style: ViewStyle = {};

  if (all) {
    style.padding = spacing[all];
  } else {
    if (vertical) style.paddingVertical = spacing[vertical];
    if (horizontal) style.paddingHorizontal = spacing[horizontal];
    if (top) style.paddingTop = spacing[top];
    if (right) style.paddingRight = spacing[right];
    if (bottom) style.paddingBottom = spacing[bottom];
    if (left) style.paddingLeft = spacing[left];
  }

  return style;
}

/**
 * Create consistent margin style
 */
export function margin(
  all?: keyof Spacing,
  vertical?: keyof Spacing,
  horizontal?: keyof Spacing,
  top?: keyof Spacing,
  right?: keyof Spacing,
  bottom?: keyof Spacing,
  left?: keyof Spacing
): ViewStyle {
  const style: ViewStyle = {};

  if (all) {
    style.margin = spacing[all];
  } else {
    if (vertical) style.marginVertical = spacing[vertical];
    if (horizontal) style.marginHorizontal = spacing[horizontal];
    if (top) style.marginTop = spacing[top];
    if (right) style.marginRight = spacing[right];
    if (bottom) style.marginBottom = spacing[bottom];
    if (left) style.marginLeft = spacing[left];
  }

  return style;
}

/**
 * Create gap style (for flexbox gaps)
 */
export function gap(value: keyof Spacing): ViewStyle {
  return {
    gap: spacing[value],
  };
}

/**
 * Safe area utilities
 */
export const safeArea = {
  top: spacing.md,
  bottom: spacing.md,
  horizontal: spacing.md,
};

/**
 * Flexbox helper utilities
 */
export const flex = {
  row: {
    flexDirection: 'row' as const,
  },
  column: {
    flexDirection: 'column' as const,
  },
  wrap: {
    flexWrap: 'wrap' as const,
  },
  nowrap: {
    flexWrap: 'nowrap' as const,
  },
  center: {
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  centerVertical: {
    justifyContent: 'center' as const,
  },
  centerHorizontal: {
    alignItems: 'center' as const,
  },
  spaceBetween: {
    justifyContent: 'space-between' as const,
  },
  spaceAround: {
    justifyContent: 'space-around' as const,
  },
  spaceEvenly: {
    justifyContent: 'space-evenly' as const,
  },
  start: {
    justifyContent: 'flex-start' as const,
    alignItems: 'flex-start' as const,
  },
  end: {
    justifyContent: 'flex-end' as const,
    alignItems: 'flex-end' as const,
  },
  stretch: {
    alignItems: 'stretch' as const,
  },
  fill: {
    flex: 1,
  },
  grow: {
    flexGrow: 1,
  },
  shrink: {
    flexShrink: 1,
  },
  noShrink: {
    flexShrink: 0,
  },
};

/**
 * Common layout patterns
 */
export const layouts = {
  /**
   * Screen container with safe area
   */
  screen: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  /**
   * Content container with max width
   */
  container: {
    width: '100%',
    maxWidth: containerMaxWidth.desktop,
    alignSelf: 'center' as const,
    paddingHorizontal: spacing.md,
  },
  /**
   * Card container
   */
  card: {
    padding: spacing.md,
    borderRadius: 8,
  },
  /**
   * Section spacing
   */
  section: {
    marginBottom: spacing.xl,
  },
  /**
   * List item spacing
   */
  listItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
};

/**
 * Grid system utilities
 */
export const grid = {
  /**
   * Create grid container
   */
  container: (columns: number = 2, gap: keyof Spacing = 'md'): ViewStyle => ({
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[gap],
  }),
  /**
   * Create grid item
   */
  item: (columns: number = 2): ViewStyle => {
    const width = `${100 / columns}%`;
    return {
      width,
      minWidth: width,
    };
  },
};

/**
 * Alignment utilities
 */
export const align = {
  left: {
    textAlign: 'left' as const,
    alignItems: 'flex-start' as const,
  },
  center: {
    textAlign: 'center' as const,
    alignItems: 'center' as const,
  },
  right: {
    textAlign: 'right' as const,
    alignItems: 'flex-end' as const,
  },
  justify: {
    justifyContent: 'space-between' as const,
  },
};

/**
 * Position utilities
 */
export const position = {
  absolute: {
    position: 'absolute' as const,
  },
  relative: {
    position: 'relative' as const,
  },
  fullWidth: {
    width: '100%',
  },
  fullHeight: {
    height: '100%',
  },
  fullSize: {
    width: '100%',
    height: '100%',
  },
};

