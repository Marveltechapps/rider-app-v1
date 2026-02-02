module.exports = {
  root: true,
  extends: ['universe/native', 'universe/web'],
  overrides: [
    {
      // Allow hardcoded colors in theme files themselves
      files: ['**/theme/**/*.ts', '**/theme/**/*.tsx', '**/colors.ts', '**/scripts/**/*.ts'],
      rules: {
        'no-restricted-syntax': 'off',
      },
    },
    {
      // Enforce theme usage in all other files
      files: ['**/*.ts', '**/*.tsx'],
      excludedFiles: ['**/theme/**/*.ts', '**/theme/**/*.tsx', '**/colors.ts', '**/scripts/**/*.ts'],
      rules: {
        'no-restricted-syntax': [
          'warn',
          {
            selector: "Literal[value=/^#[0-9A-Fa-f]{3,6}$/]",
            message: 'Hardcoded hex colors are not allowed. Use colors from the theme system via useTheme() hook instead. Exception: #000, #FFF, transparent are allowed.',
          },
          {
            selector: "Literal[value=/^rgb\\(/]",
            message: 'Hardcoded rgb colors are not allowed. Use colors from the theme system via useTheme() hook instead.',
          },
          {
            selector: "Literal[value=/^rgba\\(/]",
            message: 'Hardcoded rgba colors are not allowed. Use colors from the theme system via useTheme() hook instead.',
          },
        ],
      },
    },
  ],
};

