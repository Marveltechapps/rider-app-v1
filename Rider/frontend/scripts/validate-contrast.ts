#!/usr/bin/env node

/**
 * Script to validate theme color contrast
 * Run with: npm run validate-contrast
 */

import { validateThemeContrast, generateContrastReport } from '../src/utils/validateThemeContrast';

const validation = validateThemeContrast();
const report = generateContrastReport();

console.log(report);

if (!validation.allPass) {
  console.error('\n❌ Contrast validation failed!');
  console.error('Please fix the failing color combinations to meet WCAG AA standards.');
  process.exit(1);
} else {
  console.log('\n✅ All color combinations meet WCAG AA standards!');
  process.exit(0);
}

