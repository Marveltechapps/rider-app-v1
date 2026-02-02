import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Biometric authentication utility
 * Handles Face ID, Touch ID, and fingerprint authentication
 */

export type BiometricType = 'fingerprint' | 'facial' | 'iris' | 'none';

class BiometricAuth {
  /**
   * Check if device supports biometric authentication
   */
  async isAvailable(): Promise<boolean> {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      return hasHardware && isEnrolled;
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      return false;
    }
  }

  /**
   * Get available biometric types
   */
  async getSupportedTypes(): Promise<BiometricType[]> {
    try {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const biometricTypes: BiometricType[] = [];

      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        biometricTypes.push('fingerprint');
      }
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        biometricTypes.push('facial');
      }
      if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        biometricTypes.push('iris');
      }

      return biometricTypes.length > 0 ? biometricTypes : ['none'];
    } catch (error) {
      console.error('Error getting biometric types:', error);
      return ['none'];
    }
  }

  /**
   * Authenticate with biometrics
   */
  async authenticate(promptMessage?: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const available = await this.isAvailable();
      
      if (!available) {
        return {
          success: false,
          error: 'Biometric authentication is not available on this device',
        };
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: promptMessage || 'Authenticate to continue',
        fallbackLabel: 'Use PIN',
        disableDeviceFallback: false,
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        return { success: true };
      } else {
        return {
          success: false,
          error: result.error || 'Authentication failed',
        };
      }
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Authentication failed',
      };
    }
  }

  /**
   * Get user-friendly name for biometric type
   */
  async getBiometricName(): Promise<string> {
    const types = await this.getSupportedTypes();
    
    if (types.includes('facial')) {
      return 'Face ID';
    } else if (types.includes('fingerprint')) {
      return 'Fingerprint';
    } else if (types.includes('iris')) {
      return 'Iris Scan';
    } else {
      return 'Biometric';
    }
  }
}

export const biometricAuth = new BiometricAuth();

