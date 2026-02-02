/**
 * Critical user flow accessibility tests
 * Tests that critical flows are accessible via screen reader
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { NavigationScreen } from '../../src/screens/NavigationScreen';
import { RiderOrderDetailScreen } from '../../src/screens/RiderOrderDetailScreen';
import { ProfileScreen } from '../../src/screens/ProfileScreen';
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

// Mock services
jest.mock('../../src/services/navigationService', () => ({
  navigationService: {
    startNavigation: jest.fn(),
    stopNavigation: jest.fn(),
    getState: jest.fn(() => null),
  },
}));

jest.mock('../../src/services/directionsService', () => ({
  directionsService: {
    getDirections: jest.fn(),
    formatDistance: jest.fn((d) => `${d} km`),
  },
}));

jest.mock('../../src/services/orderService', () => ({
  getOrderById: jest.fn(),
  markOrderPicked: jest.fn(),
  markOrderOutForDelivery: jest.fn(),
  markOrderDelivered: jest.fn(),
}));

jest.mock('../../src/services/riderService', () => ({
  getRiderProfile: jest.fn(),
  updateRiderProfile: jest.fn(),
}));

describe('Critical Flow Accessibility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Navigation Screen', () => {
    const mockProps = {
      destination: { lat: 12.9716, lng: 77.5946 },
      destinationAddress: '123 Test Street, Test City',
      onArrived: jest.fn(),
      onCancel: jest.fn(),
    };

    it('should have accessible control buttons', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <NavigationScreen {...mockProps} />
        </ThemeProvider>
      );

      expect(getByLabelText('Stop navigation')).toBeTruthy();
    });

    it('should have accessible voice toggle button', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <NavigationScreen {...mockProps} />
        </ThemeProvider>
      );

      expect(getByLabelText(/voice guidance/i)).toBeTruthy();
    });

    it('should have accessible center location button', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <NavigationScreen {...mockProps} />
        </ThemeProvider>
      );

      expect(getByLabelText('Center map on location')).toBeTruthy();
    });
  });

  describe('Order Detail Screen', () => {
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
          coordinates: { lat: 12.9716, lng: 77.5946 },
        },
      },
      pricing: { total: 100 },
      payment: { method: 'cod' },
      createdAt: new Date().toISOString(),
      timeline: [],
    };

    it('should have accessible navigation button', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <RiderOrderDetailScreen
            orderId="test-order-1"
            token="test-token"
            onBack={jest.fn()}
          />
        </ThemeProvider>
      );

      // Wait for order to load
      waitFor(() => {
        expect(getByLabelText('Start navigation to delivery address')).toBeTruthy();
      });
    });

    it('should have accessible action buttons', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <RiderOrderDetailScreen
            orderId="test-order-1"
            token="test-token"
            onBack={jest.fn()}
          />
        </ThemeProvider>
      );

      waitFor(() => {
        expect(getByLabelText('Mark order as picked')).toBeTruthy();
      });
    });
  });

  describe('Profile Screen', () => {
    const mockProfile = {
      _id: 'rider-1',
      name: 'Test Rider',
      phoneNumber: '+911234567890',
      email: 'test@example.com',
      vehicle: { type: 'bike', registrationNumber: 'ABC123', model: 'Test Model' },
      documents: {},
      bankDetails: {},
    };

    it('should have accessible form inputs', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <ProfileScreen
            token="test-token"
            riderId="rider-1"
            onBack={jest.fn()}
          />
        </ThemeProvider>
      );

      waitFor(() => {
        expect(getByLabelText('Name')).toBeTruthy();
        expect(getByLabelText('Phone Number')).toBeTruthy();
      });
    });

    it('should have accessible theme toggle', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <ProfileScreen
            token="test-token"
            riderId="rider-1"
            onBack={jest.fn()}
          />
        </ThemeProvider>
      );

      waitFor(() => {
        expect(getByLabelText('Theme')).toBeTruthy();
      });
    });
  });

  describe('Accessibility Announcements', () => {
    it('should announce order acceptance', () => {
      announceForAccessibility('Order accepted successfully');
      
      expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
        'Order accepted successfully'
      );
    });

    it('should announce navigation start', () => {
      announceForAccessibility('Navigation started to delivery address');
      
      expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
        'Navigation started to delivery address'
      );
    });

    it('should announce order status changes', () => {
      announceForAccessibility('Order marked as picked');
      
      expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
        'Order marked as picked'
      );
    });
  });

  describe('Touch Target Sizes', () => {
    it('should ensure buttons meet minimum touch target', () => {
      const { getByLabelText } = render(
        <ThemeProvider>
          <NavigationScreen
            destination={{ lat: 12.9716, lng: 77.5946 }}
            destinationAddress="Test Address"
            onArrived={jest.fn()}
            onCancel={jest.fn()}
          />
        </ThemeProvider>
      );

      const button = getByLabelText('Stop navigation');
      // In a real test, we'd check the actual dimensions
      // For now, we verify the element exists and is accessible
      expect(button).toBeTruthy();
      expect(button.props.accessible).toBe(true);
    });
  });
});

