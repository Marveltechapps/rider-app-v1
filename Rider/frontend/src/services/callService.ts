import { Linking, Alert } from 'react-native';
import { apiClient } from './apiClient';

export interface MaskedCallResponse {
  success: boolean;
  maskedNumber: string;
  expiresAt: string;
  callId: string;
}

export interface CallLog {
  callId: string;
  orderId: string;
  customerPhoneNumber: string;
  maskedNumber: string;
  duration: number;
  startTime: string;
  endTime?: string;
  status: 'initiated' | 'connected' | 'ended' | 'failed';
}

class CallService {
  /**
   * Request masked number for customer call
   */
  async getMaskedNumber(orderId: string, customerPhoneNumber: string): Promise<MaskedCallResponse> {
    try {
      const response = await apiClient.post<MaskedCallResponse>(
        '/api/calls/request-masked-number',
        {
          orderId,
          customerPhoneNumber,
          purpose: 'delivery',
        }
      );

      return response;
    } catch (error) {
      console.error('Failed to get masked number:', error);
      throw error;
    }
  }

  /**
   * Initiate call to customer using masked number
   */
  async callCustomer(orderId: string, customerPhoneNumber: string): Promise<void> {
    try {
      // Get masked number from backend
      const maskedCall = await this.getMaskedNumber(orderId, customerPhoneNumber);

      if (!maskedCall.success) {
        throw new Error('Failed to get masked number');
      }

      // Initiate call using device dialer
      const phoneUrl = `tel:${maskedCall.maskedNumber}`;
      const canOpen = await Linking.canOpenURL(phoneUrl);

      if (!canOpen) {
        throw new Error('Cannot make phone calls on this device');
      }

      await Linking.openURL(phoneUrl);

      // Log call initiation
      await this.logCallInitiated(maskedCall.callId, orderId);
    } catch (error) {
      console.error('Failed to call customer:', error);
      Alert.alert(
        'Call Failed',
        error instanceof Error ? error.message : 'Unable to initiate call'
      );
    }
  }

  /**
   * Direct call (fallback - shows customer number)
   */
  async callCustomerDirect(customerPhoneNumber: string): Promise<void> {
    try {
      const phoneUrl = `tel:${customerPhoneNumber}`;
      const canOpen = await Linking.canOpenURL(phoneUrl);

      if (!canOpen) {
        throw new Error('Cannot make phone calls on this device');
      }

      Alert.alert(
        'Call Customer',
        `This will reveal your phone number to the customer. Continue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Call',
            onPress: async () => {
              await Linking.openURL(phoneUrl);
            },
          },
        ]
      );
    } catch (error) {
      console.error('Failed to call customer directly:', error);
      Alert.alert('Call Failed', 'Unable to initiate call');
    }
  }

  /**
   * Call support/dispatch
   */
  async callSupport(): Promise<void> {
    const supportNumber = '+911234567890'; // Replace with actual support number
    
    try {
      const phoneUrl = `tel:${supportNumber}`;
      const canOpen = await Linking.canOpenURL(phoneUrl);

      if (!canOpen) {
        throw new Error('Cannot make phone calls on this device');
      }

      await Linking.openURL(phoneUrl);
    } catch (error) {
      console.error('Failed to call support:', error);
      Alert.alert('Call Failed', 'Unable to call support');
    }
  }

  /**
   * Log call initiated
   */
  private async logCallInitiated(callId: string, orderId: string): Promise<void> {
    try {
      await apiClient.post('/api/calls/log', {
        callId,
        orderId,
        event: 'initiated',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to log call:', error);
    }
  }

  /**
   * Get call logs for order
   */
  async getCallLogs(orderId: string): Promise<CallLog[]> {
    try {
      const response = await apiClient.get<{ calls: CallLog[] }>(
        `/api/calls/logs?orderId=${orderId}`
      );

      return response.calls || [];
    } catch (error) {
      console.error('Failed to get call logs:', error);
      return [];
    }
  }

  /**
   * Get all call logs for rider
   */
  async getAllCallLogs(limit: number = 50): Promise<CallLog[]> {
    try {
      const response = await apiClient.get<{ calls: CallLog[] }>(
        `/api/calls/logs?limit=${limit}`
      );

      return response.calls || [];
    } catch (error) {
      console.error('Failed to get call logs:', error);
      return [];
    }
  }
}

export const callService = new CallService();

