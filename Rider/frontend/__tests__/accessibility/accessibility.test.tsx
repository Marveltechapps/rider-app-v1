/**
 * Accessibility test suite
 * Tests critical accessibility features across the app
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { Button } from '../../src/components/Button';
import { Icon } from '../../src/components/Icon';
import { PhoneLoginScreen } from '../../src/screens/auth/PhoneLoginScreen';
import { OrderAcceptanceScreen } from '../../src/screens/OrderAcceptanceScreen';
import { makeAccessibleButton, announceForAccessibility } from '../../src/theme/accessibility';

// Mock AccessibilityInfo
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    AccessibilityInfo: {
      ...RN.AccessibilityInfo,
      announceForAccessibility: jest.fn(),
      isReduceMotionEnabled: jest.fn(() => Promise.resolve(false)),
      isScreenReaderEnabled: jest.fn(() => Promise.resolve(false)),
    },
  };
});

describe('Accessibility Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Button Component', () => {
    it('should have accessibility label', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button title="Test Button" onPress={() => {}} accessibilityLabel="Test Button" />
        </ThemeProvider>
      );

      expect(getByLabelText('Test Button')).toBeTruthy();
    });

    it('should have accessibility role', () => {
      const { getByRole } = render(
        <ThemeProvider>
          <Button title="Test Button" onPress={() => {}} />
        </ThemeProvider>
      );

      expect(getByRole('button')).toBeTruthy();
    });

    it('should have accessibility state for disabled', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button title="Disabled Button" onPress={() => {}} disabled accessibilityLabel="Disabled Button" />
        </ThemeProvider>
      );

      const button = getByLabelText('Disabled Button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('should have accessibility state for loading', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button title="Loading Button" onPress={() => {}} loading accessibilityLabel="Loading Button" />
        </ThemeProvider>
      );

      const button = getByLabelText('Loading Button');
      expect(button.props.accessibilityState.busy).toBe(true);
    });
  });

  describe('Icon Component', () => {
    it('should have accessibility label from icon registry', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Icon name="dashboard" size="md" />
        </ThemeProvider>
      );

      expect(getByLabelText('Dashboard')).toBeTruthy();
    });

    it('should allow custom accessibility label override', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Icon name="dashboard" size="md" accessibilityLabel="Custom Dashboard Label" />
        </ThemeProvider>
      );

      expect(getByLabelText('Custom Dashboard Label')).toBeTruthy();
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

  describe('Accessibility Utilities', () => {
    it('should create accessible button props', () => {
      const props = makeAccessibleButton('Test Button', 'Double tap to test');
      
      expect(props.accessible).toBe(true);
      expect(props.accessibilityRole).toBe('button');
      expect(props.accessibilityLabel).toBe('Test Button');
      expect(props.accessibilityHint).toBe('Double tap to test');
    });

    it('should announce for accessibility', () => {
      announceForAccessibility('Test announcement');
      
      expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Test announcement');
    });
  });

  describe('PhoneLoginScreen', () => {
    it('should have accessible phone input', () => {
      const mockOnOTPSent = jest.fn();
      const { getByLabelText } = render(
        <ThemeProvider>
          <PhoneLoginScreen onOTPSent={mockOnOTPSent} />
        </ThemeProvider>
      );

      expect(getByLabelText('Phone number')).toBeTruthy();
    });

    it('should have accessible send OTP button', () => {
      const mockOnOTPSent = jest.fn();
      const { getByLabelText } = render(
        <ThemeProvider>
          <PhoneLoginScreen onOTPSent={mockOnOTPSent} />
        </ThemeProvider>
      );

      expect(getByLabelText('Send OTP')).toBeTruthy();
    });
  });

  describe('OrderAcceptanceScreen', () => {
    const mockOrder = {
      _id: 'test-order-1',
      orderNumber: 'ORD-001',
      status: 'assigned',
      items: [{ productName: 'Test Product', quantity: 1, unit: 'piece', pricePerUnit: 100, totalPrice: 100 }],
      delivery: {
        address: {
          addressLine1: '123 Test St',
          city: 'Test City',
          state: 'Test State',
          pincode: '123456',
        },
      },
      pricing: { total: 100 },
      payment: { method: 'cod' },
      createdAt: new Date().toISOString(),
      timeline: [],
    };

    it('should have accessible accept button', () => {
      const mockOnAccept = jest.fn();
      const mockOnReject = jest.fn();
      const { getByLabelText } = render(
        <ThemeProvider>
          <OrderAcceptanceScreen
            order={mockOrder}
            onAccept={mockOnAccept}
            onReject={mockOnReject}
            onTimeout={() => {}}
          />
        </ThemeProvider>
      );

      expect(getByLabelText('Accept order')).toBeTruthy();
    });

    it('should have accessible reject button', () => {
      const mockOnAccept = jest.fn();
      const mockOnReject = jest.fn();
      const { getByLabelText } = render(
        <ThemeProvider>
          <OrderAcceptanceScreen
            order={mockOrder}
            onAccept={mockOnAccept}
            onReject={mockOnReject}
            onTimeout={() => {}}
          />
        </ThemeProvider>
      );

      expect(getByLabelText('Reject order')).toBeTruthy();
    });
  });

  describe('Color Contrast', () => {
    it('should validate theme colors meet WCAG AA', async () => {
      const { validateThemeContrast } = require('../../src/utils/validateThemeContrast');
      const validation = validateThemeContrast();
      
      // Check that all critical combinations pass
      const criticalFailures = validation.failures.filter(
        (f: any) => f.combo.name.includes('text.primary') || f.combo.name.includes('text.secondary')
      );
      
      expect(criticalFailures.length).toBe(0);
    });
  });

  describe('Font Scaling', () => {
    it('should enable font scaling on Button text', () => {
      const { getByText } = render(
        <ThemeProvider>
          <Button title="Test Button" onPress={() => {}} />
        </ThemeProvider>
      );

      const text = getByText('Test Button');
      expect(text.props.allowFontScaling).toBe(true);
    });
  });
});

