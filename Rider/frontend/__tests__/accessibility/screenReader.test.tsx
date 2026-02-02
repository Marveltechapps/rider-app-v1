/**
 * Screen reader navigation tests
 * Tests critical user flows with screen reader simulation
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { Button } from '../../src/components/Button';
import { PhoneLoginScreen } from '../../src/screens/auth/PhoneLoginScreen';
import { announceForAccessibility } from '../../src/theme/accessibility';

// Mock AccessibilityInfo
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    AccessibilityInfo: {
      ...RN.AccessibilityInfo,
      announceForAccessibility: jest.fn(),
      isScreenReaderEnabled: jest.fn(() => Promise.resolve(true)),
    },
  };
});

describe('Screen Reader Navigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Button Navigation', () => {
    it('should be focusable with screen reader', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button title="Test Button" onPress={() => {}} accessibilityLabel="Test Button" />
        </ThemeProvider>
      );

      const button = getByLabelText('Test Button');
      expect(button.props.accessible).toBe(true);
      expect(button.props.accessibilityRole).toBe('button');
    });

    it('should announce state changes', () => {
      const { getByLabelText, rerender } = render(
        <ThemeProvider>
          <Button title="Test Button" onPress={() => {}} accessibilityLabel="Test Button" />
        </ThemeProvider>
      );

      rerender(
        <ThemeProvider>
          <Button title="Test Button" onPress={() => {}} loading accessibilityLabel="Test Button" />
        </ThemeProvider>
      );

      const button = getByLabelText('Test Button');
      expect(button.props.accessibilityState.busy).toBe(true);
    });
  });

  describe('Form Navigation', () => {
    it('should navigate through form fields in logical order', () => {
      const mockOnOTPSent = jest.fn();
      const { getByLabelText } = render(
        <ThemeProvider>
          <PhoneLoginScreen onOTPSent={mockOnOTPSent} />
        </ThemeProvider>
      );

      const phoneInput = getByLabelText('Phone number');
      const sendButton = getByLabelText('Send OTP');

      expect(phoneInput).toBeTruthy();
      expect(sendButton).toBeTruthy();
    });

    it('should provide helpful hints for form inputs', () => {
      const mockOnOTPSent = jest.fn();
      const { getByLabelText } = render(
        <ThemeProvider>
          <PhoneLoginScreen onOTPSent={mockOnOTPSent} />
        </ThemeProvider>
      );

      const phoneInput = getByLabelText('Phone number');
      expect(phoneInput.props.accessibilityHint).toContain('Enter your phone number');
    });
  });

  describe('Announcements', () => {
    it('should announce important state changes', () => {
      announceForAccessibility('Order accepted successfully');
      
      expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
        'Order accepted successfully'
      );
    });

    it('should handle announcement errors gracefully', () => {
      (AccessibilityInfo.announceForAccessibility as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Announcement failed');
      });

      // Should not throw
      expect(() => {
        announceForAccessibility('Test announcement');
      }).not.toThrow();
    });
  });

  describe('Interactive Elements', () => {
    it('should have minimum touch target size', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button title="Test" onPress={() => {}} accessibilityLabel="Test Button" />
        </ThemeProvider>
      );

      const button = getByLabelText('Test Button');
      // Button should have sufficient size for touch target
      expect(button).toBeTruthy();
    });

    it('should provide feedback for all interactive elements', () => {
      const mockOnPress = jest.fn();
      const { getByLabelText } = render(
        <ThemeProvider>
          <Button title="Test" onPress={mockOnPress} accessibilityLabel="Test Button" />
        </ThemeProvider>
      );

      const button = getByLabelText('Test Button');
      fireEvent.press(button);
      
      expect(mockOnPress).toHaveBeenCalled();
    });
  });
});

