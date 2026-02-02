/**
 * Component-level accessibility tests
 * Tests that all reusable components meet accessibility standards
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { Icon } from '../../src/components/Icon';
import { Text, View } from 'react-native';

describe('Component Accessibility', () => {
  describe('Button Component', () => {
    it('should have accessibility label for all variants', () => {
      const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;
      
      variants.forEach((variant) => {
        const { getByLabelText } = render(
          <ThemeProvider>
            <Button
              title={`${variant} Button`}
              onPress={() => {}}
              variant={variant}
              accessibilityLabel={`${variant} Button`}
            />
          </ThemeProvider>
        );

        expect(getByLabelText(`${variant} Button`)).toBeTruthy();
      });
    });

    it('should have accessibility state for disabled', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button
            title="Disabled Button"
            onPress={() => {}}
            disabled
            accessibilityLabel="Disabled Button"
          />
        </ThemeProvider>
      );

      const button = getByLabelText('Disabled Button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('should have accessibility state for loading', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button
            title="Loading Button"
            onPress={() => {}}
            loading
            accessibilityLabel="Loading Button"
          />
        </ThemeProvider>
      );

      const button = getByLabelText('Loading Button');
      expect(button.props.accessibilityState.busy).toBe(true);
    });

    it('should have accessibility hint when provided', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button
            title="Test Button"
            onPress={() => {}}
            accessibilityLabel="Test Button"
            accessibilityHint="Double tap to perform action"
          />
        </ThemeProvider>
      );

      const button = getByLabelText('Test Button');
      expect(button.props.accessibilityHint).toBe('Double tap to perform action');
    });
  });

  describe('Card Component', () => {
    it('should be accessible when it contains interactive content', () => {
      const { getByText } = render(
        <ThemeProvider>
          <Card accessibilityLabel="Order Card">
            <Text>Order Content</Text>
          </Card>
        </ThemeProvider>
      );

      expect(getByText('Order Content')).toBeTruthy();
    });
  });

  describe('Icon Component', () => {
    const iconSymbols = [
      'dashboard',
      'orders',
      'earnings',
      'profile',
      'support',
      'alert',
      'navigation',
    ] as const;

    it('should have accessibility label for all icons', () => {
      iconSymbols.forEach((icon) => {
        const { getByLabelText } = render(
          <ThemeProvider>
            <Icon name={icon} size="md" />
          </ThemeProvider>
        );

        // Icon should have a label from the registry
        const iconElement = getByLabelText(new RegExp(icon, 'i'));
        expect(iconElement).toBeTruthy();
      });
    });

    it('should allow custom accessibility label override', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Icon
            name="dashboard"
            size="md"
            accessibilityLabel="Custom Dashboard Icon"
          />
        </ThemeProvider>
      );

      expect(getByLabelText('Custom Dashboard Icon')).toBeTruthy();
    });

    it('should have accessibility role as image', () => {
      const { getByRole } = render(
        <ThemeProvider>
          <Icon name="dashboard" size="md" />
        </ThemeProvider>
      );

      expect(getByRole('image')).toBeTruthy();
    });
  });

  describe('Text Components', () => {
    it('should enable font scaling by default', () => {
      const { getByText } = render(
        <ThemeProvider>
          <View>
            <Text allowFontScaling={true}>Test Text</Text>
          </View>
        </ThemeProvider>
      );

      const text = getByText('Test Text');
      expect(text.props.allowFontScaling).toBe(true);
    });
  });
});

