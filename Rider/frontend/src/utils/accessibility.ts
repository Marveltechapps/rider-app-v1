/**
 * Accessibility utilities for WCAG compliance
 * Includes contrast ratio calculation and validation
 */

/**
 * Convert hex color to RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Get relative luminance of a color
 * Based on WCAG 2.1 specification
 */
function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;

  // Convert to relative luminance
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((val) => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Calculate contrast ratio between two colors
 * Returns a value between 1 (no contrast) and 21 (maximum contrast)
 */
export function getContrastRatio(color1: string, color2: string): number {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if contrast ratio meets WCAG AA standard
 * AA requires 4.5:1 for normal text, 3:1 for large text
 */
export function meetsWCAGAA(
  foreground: string,
  background: string,
  isLargeText: boolean = false
): boolean {
  const ratio = getContrastRatio(foreground, background);
  return isLargeText ? ratio >= 3 : ratio >= 4.5;
}

/**
 * Check if contrast ratio meets WCAG AAA standard
 * AAA requires 7:1 for normal text, 4.5:1 for large text
 */
export function meetsWCAGAAA(
  foreground: string,
  background: string,
  isLargeText: boolean = false
): boolean {
  const ratio = getContrastRatio(foreground, background);
  return isLargeText ? ratio >= 4.5 : ratio >= 7;
}

/**
 * Get accessible text color for a given background
 * Returns the best contrast option
 */
export function getAccessibleTextColor(
  background: string,
  lightColor: string = '#FFFFFF',
  darkColor: string = '#000000'
): string {
  const lightRatio = getContrastRatio(lightColor, background);
  const darkRatio = getContrastRatio(darkColor, background);

  return lightRatio > darkRatio ? lightColor : darkColor;
}

/**
 * Get accessible color variant that meets WCAG AA
 */
export function getAccessibleColor(
  foreground: string,
  background: string,
  colorScale: Record<string, string>
): string {
  // Try darker/lighter variants to find accessible option
  const keys = Object.keys(colorScale).sort((a, b) => parseInt(a) - parseInt(b));
  
  for (const key of keys) {
    const color = colorScale[key];
    if (meetsWCAGAA(color, background)) {
      return color;
    }
  }

  // Fallback to original if no variant works
  return foreground;
}

/**
 * Validate color combinations in a theme
 */
export interface ColorCombo {
  foreground: string;
  background: string;
  name: string;
}

export interface ContrastResult {
  combo: ColorCombo;
  ratio: number;
  meetsAA: boolean;
  meetsAAA: boolean;
  isLargeText: boolean;
}

export function validateColorCombinations(
  combinations: ColorCombo[],
  isLargeText: boolean = false
): ContrastResult[] {
  return combinations.map((combo) => {
    const ratio = getContrastRatio(combo.foreground, combo.background);
    return {
      combo,
      ratio,
      meetsAA: meetsWCAGAA(combo.foreground, combo.background, isLargeText),
      meetsAAA: meetsWCAGAAA(combo.foreground, combo.background, isLargeText),
      isLargeText,
    };
  });
}

/**
 * Get minimum font size for a color combination to meet WCAG AA
 */
export function getMinimumFontSize(
  foreground: string,
  background: string
): number {
  const ratio = getContrastRatio(foreground, background);
  
  // Large text threshold is 18pt or 14pt bold
  if (ratio >= 3) {
    return 14; // Can use large text (14pt bold)
  } else if (ratio >= 4.5) {
    return 16; // Can use normal text
  } else {
    return 18; // Must use large text
  }
}

