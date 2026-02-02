/**
 * Color contrast audit script
 * Validates all color combinations for WCAG AA compliance
 */

import { lightColors, darkColors } from '../src/theme/colors';
import { validateColorCombinations, ColorCombo } from '../src/utils/accessibility';

// Define critical color combinations to test
const lightCombinations: ColorCombo[] = [
  // Text on backgrounds
  { foreground: lightColors.text.primary, background: lightColors.background.primary, name: 'Primary text on white' },
  { foreground: lightColors.text.secondary, background: lightColors.background.primary, name: 'Secondary text on white' },
  { foreground: lightColors.text.tertiary, background: lightColors.background.primary, name: 'Tertiary text on white' },
  { foreground: lightColors.text.inverse, background: lightColors.primary[600], name: 'Inverse text on primary' },
  { foreground: lightColors.text.link, background: lightColors.background.primary, name: 'Link text on white' },
  
  // Primary button
  { foreground: lightColors.text.inverse, background: lightColors.primary[600], name: 'White text on primary button' },
  { foreground: lightColors.text.inverse, background: lightColors.primary[700], name: 'White text on primary button (pressed)' },
  
  // Error states
  { foreground: lightColors.text.inverse, background: lightColors.error[600], name: 'White text on error' },
  { foreground: lightColors.text.primary, background: lightColors.surface.danger, name: 'Text on danger surface' },
  
  // Success states
  { foreground: lightColors.text.primary, background: lightColors.surface.success, name: 'Text on success surface' },
  
  // Borders
  { foreground: lightColors.border.focus, background: lightColors.background.primary, name: 'Focus border on white' },
  { foreground: lightColors.border.error, background: lightColors.background.primary, name: 'Error border on white' },
];

const darkCombinations: ColorCombo[] = [
  // Text on backgrounds
  { foreground: darkColors.text.primary, background: darkColors.background.primary, name: 'Primary text on dark' },
  { foreground: darkColors.text.secondary, background: darkColors.background.primary, name: 'Secondary text on dark' },
  { foreground: darkColors.text.tertiary, background: darkColors.background.primary, name: 'Tertiary text on dark' },
  { foreground: darkColors.text.inverse, background: darkColors.primary[600], name: 'Inverse text on primary (dark)' },
  { foreground: darkColors.text.link, background: darkColors.background.primary, name: 'Link text on dark' },
  
  // Primary button
  { foreground: darkColors.text.inverse, background: darkColors.primary[600], name: 'White text on primary button (dark)' },
  
  // Error states
  { foreground: darkColors.text.inverse, background: darkColors.error[600], name: 'White text on error (dark)' },
  { foreground: darkColors.text.primary, background: darkColors.surface.danger, name: 'Text on danger surface (dark)' },
  
  // Borders
  { foreground: darkColors.border.focus, background: darkColors.background.primary, name: 'Focus border on dark' },
  { foreground: darkColors.border.error, background: darkColors.background.primary, name: 'Error border on dark' },
];

console.log('🔍 Auditing Light Theme Color Combinations...\n');
const lightResults = validateColorCombinations(lightCombinations);
lightResults.forEach((result) => {
  const status = result.meetsAA ? '✅' : '❌';
  console.log(`${status} ${result.combo.name}: ${result.ratio.toFixed(2)}:1 ${result.meetsAA ? '(AA)' : '(FAILS AA)'}`);
});

console.log('\n🔍 Auditing Dark Theme Color Combinations...\n');
const darkResults = validateColorCombinations(darkCombinations);
darkResults.forEach((result) => {
  const status = result.meetsAA ? '✅' : '❌';
  console.log(`${status} ${result.combo.name}: ${result.ratio.toFixed(2)}:1 ${result.meetsAA ? '(AA)' : '(FAILS AA)'}`);
});

const allPass = [...lightResults, ...darkResults].every((r) => r.meetsAA);
console.log(`\n${allPass ? '✅' : '❌'} Overall: ${allPass ? 'All combinations meet WCAG AA' : 'Some combinations fail WCAG AA'}`);
