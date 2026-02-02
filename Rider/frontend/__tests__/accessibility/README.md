# Accessibility Test Suite

This directory contains comprehensive accessibility tests for the Rider app, ensuring WCAG AA compliance and screen reader compatibility.

## Test Files

- **`accessibility.test.tsx`**: Core accessibility tests for components and utilities
- **`screenReader.test.tsx`**: Screen reader navigation and interaction tests
- **`criticalFlows.test.tsx`**: Tests for critical user flows (navigation, order management, profile)
- **`componentAccessibility.test.tsx`**: Component-level accessibility validation

## Running Tests

### Run all accessibility tests
```bash
npm run test:a11y
```

### Run in CI mode
```bash
npm run test:a11y:ci
```

### Run specific test file
```bash
npm test -- __tests__/accessibility/accessibility.test.tsx
```

## Test Coverage

The accessibility test suite covers:

1. **Component Accessibility**
   - Button components (all variants)
   - Icon components
   - Card components
   - Text components with font scaling

2. **Screen Reader Support**
   - Navigation flows
   - Form interactions
   - State announcements
   - Touch target sizes

3. **Critical User Flows**
   - Order acceptance flow
   - Navigation flow
   - Order detail management
   - Profile management

4. **Accessibility Utilities**
   - `makeAccessibleButton()` helper
   - `announceForAccessibility()` function
   - Color contrast validation

## CI/CD Integration

Accessibility tests run automatically in the CI pipeline on every PR. The build will fail if:
- Any accessibility test fails
- Color contrast validation fails
- Required accessibility labels are missing

## Adding New Tests

When adding new components or screens:

1. Add accessibility tests in the appropriate test file
2. Ensure all interactive elements have `accessibilityLabel`
3. Test with screen reader simulation
4. Validate color contrast for new color combinations

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [React Native Accessibility](https://reactnative.dev/docs/accessibility)
- [Testing Library Accessibility](https://testing-library.com/docs/dom-testing-library/api-accessibility)
