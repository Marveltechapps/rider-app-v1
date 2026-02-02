/**
 * Theme contrast validation utility
 * Validates all color combinations in the theme meet WCAG AA standards
 */

import { lightColors, darkColors, highContrastLightColors, highContrastDarkColors } from '../theme/colors';
import { validateColorCombinations, ColorCombo, ContrastResult } from './accessibility';

/**
 * Generate all color combinations from a theme
 */
function generateColorCombinations(themeName: string, colors: any): ColorCombo[] {
  const combinations: ColorCombo[] = [];

  // Text on background combinations
  combinations.push({
    name: `${themeName} - text.primary on background.primary`,
    foreground: colors.text.primary,
    background: colors.background.primary,
  });

  combinations.push({
    name: `${themeName} - text.secondary on background.primary`,
    foreground: colors.text.secondary,
    background: colors.background.primary,
  });

  combinations.push({
    name: `${themeName} - text.tertiary on background.primary`,
    foreground: colors.text.tertiary,
    background: colors.background.primary,
  });

  combinations.push({
    name: `${themeName} - text.inverse on primary.600`,
    foreground: colors.text.inverse,
    background: colors.primary[600],
  });

  combinations.push({
    name: `${themeName} - text.primary on surface.default`,
    foreground: colors.text.primary,
    background: colors.surface.default,
  });

  combinations.push({
    name: `${themeName} - text.link on background.primary`,
    foreground: colors.text.link,
    background: colors.background.primary,
  });

  // Border combinations
  combinations.push({
    name: `${themeName} - border.focus on background.primary`,
    foreground: colors.border.focus,
    background: colors.background.primary,
  });

  combinations.push({
    name: `${themeName} - border.error on background.primary`,
    foreground: colors.border.error,
    background: colors.background.primary,
  });

  // Primary color combinations
  combinations.push({
    name: `${themeName} - primary.600 on background.primary`,
    foreground: colors.primary[600],
    background: colors.background.primary,
  });

  combinations.push({
    name: `${themeName} - text.inverse on primary.600`,
    foreground: colors.text.inverse,
    background: colors.primary[600],
  });

  // Error color combinations
  combinations.push({
    name: `${themeName} - error.500 on background.primary`,
    foreground: colors.error[500],
    background: colors.background.primary,
  });

  // Warning color combinations
  combinations.push({
    name: `${themeName} - warning.500 on background.primary`,
    foreground: colors.warning[500],
    background: colors.background.primary,
  });

  // Success color combinations
  combinations.push({
    name: `${themeName} - success.500 on background.primary`,
    foreground: colors.success[500],
    background: colors.background.primary,
  });

  return combinations;
}

/**
 * Validate all theme color combinations
 */
export function validateThemeContrast(): {
  light: ContrastResult[];
  dark: ContrastResult[];
  highContrastLight: ContrastResult[];
  highContrastDark: ContrastResult[];
  allPass: boolean;
  failures: ContrastResult[];
} {
  const lightCombos = generateColorCombinations('Light', lightColors);
  const darkCombos = generateColorCombinations('Dark', darkColors);
  const highContrastLightCombos = generateColorCombinations('High Contrast Light', highContrastLightColors);
  const highContrastDarkCombos = generateColorCombinations('High Contrast Dark', highContrastDarkColors);

  const lightResults = validateColorCombinations(lightCombos, false);
  const darkResults = validateColorCombinations(darkCombos, false);
  const highContrastLightResults = validateColorCombinations(highContrastLightCombos, false);
  const highContrastDarkResults = validateColorCombinations(highContrastDarkCombos, false);

  const allResults = [
    ...lightResults,
    ...darkResults,
    ...highContrastLightResults,
    ...highContrastDarkResults,
  ];

  const failures = allResults.filter((result) => !result.meetsAA);
  const allPass = failures.length === 0;

  return {
    light: lightResults,
    dark: darkResults,
    highContrastLight: highContrastLightResults,
    highContrastDark: highContrastDarkResults,
    allPass,
    failures,
  };
}

/**
 * Generate a contrast report
 */
export function generateContrastReport(): string {
  const validation = validateThemeContrast();
  
  let report = '=== Theme Contrast Validation Report ===\n\n';
  
  report += `Overall Status: ${validation.allPass ? '✅ PASS' : '❌ FAIL'}\n`;
  report += `Total Combinations Tested: ${validation.light.length + validation.dark.length + validation.highContrastLight.length + validation.highContrastDark.length}\n`;
  report += `Failures: ${validation.failures.length}\n\n`;

  if (validation.failures.length > 0) {
    report += '=== Failures ===\n';
    validation.failures.forEach((failure) => {
      report += `\n${failure.combo.name}:\n`;
      report += `  Ratio: ${failure.ratio.toFixed(2)}:1\n`;
      report += `  Meets AA: ${failure.meetsAA ? 'Yes' : 'No'}\n`;
      report += `  Meets AAA: ${failure.meetsAAA ? 'Yes' : 'No'}\n`;
    });
  }

  report += '\n=== Summary by Theme ===\n';
  
  const lightFailures = validation.light.filter((r) => !r.meetsAA).length;
  const darkFailures = validation.dark.filter((r) => !r.meetsAA).length;
  const highContrastLightFailures = validation.highContrastLight.filter((r) => !r.meetsAA).length;
  const highContrastDarkFailures = validation.highContrastDark.filter((r) => !r.meetsAA).length;

  report += `Light Theme: ${lightFailures === 0 ? '✅' : '❌'} ${lightFailures} failures\n`;
  report += `Dark Theme: ${darkFailures === 0 ? '✅' : '❌'} ${darkFailures} failures\n`;
  report += `High Contrast Light: ${highContrastLightFailures === 0 ? '✅' : '❌'} ${highContrastLightFailures} failures\n`;
  report += `High Contrast Dark: ${highContrastDarkFailures === 0 ? '✅' : '❌'} ${highContrastDarkFailures} failures\n`;

  return report;
}

