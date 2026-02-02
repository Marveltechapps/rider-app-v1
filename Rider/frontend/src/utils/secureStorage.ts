import * as SecureStore from 'expo-secure-store';

/**
 * Secure storage utility using Expo SecureStore
 * Stores sensitive data like tokens, credentials securely
 */

export const SecureStorageKeys = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  RIDER_ID: 'rider_id',
  PHONE_NUMBER: 'phone_number',
  BIOMETRIC_ENABLED: 'biometric_enabled',
} as const;

class SecureStorage {
  /**
   * Save a value securely
   */
  async save(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error(`Failed to save ${key} to secure storage:`, error);
      throw error;
    }
  }

  /**
   * Get a value from secure storage
   */
  async get(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error(`Failed to get ${key} from secure storage:`, error);
      return null;
    }
  }

  /**
   * Delete a value from secure storage
   */
  async delete(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error(`Failed to delete ${key} from secure storage:`, error);
      throw error;
    }
  }

  /**
   * Clear all secure storage
   */
  async clearAll(): Promise<void> {
    try {
      const keys = Object.values(SecureStorageKeys);
      await Promise.all(keys.map((key) => this.delete(key)));
    } catch (error) {
      console.error('Failed to clear secure storage:', error);
      throw error;
    }
  }

  /**
   * Save auth tokens
   */
  async saveAuthTokens(authToken: string, refreshToken?: string): Promise<void> {
    await this.save(SecureStorageKeys.AUTH_TOKEN, authToken);
    if (refreshToken) {
      await this.save(SecureStorageKeys.REFRESH_TOKEN, refreshToken);
    }
  }

  /**
   * Get auth token
   */
  async getAuthToken(): Promise<string | null> {
    return this.get(SecureStorageKeys.AUTH_TOKEN);
  }

  /**
   * Get refresh token
   */
  async getRefreshToken(): Promise<string | null> {
    return this.get(SecureStorageKeys.REFRESH_TOKEN);
  }

  /**
   * Clear auth tokens
   */
  async clearAuthTokens(): Promise<void> {
    await this.delete(SecureStorageKeys.AUTH_TOKEN);
    await this.delete(SecureStorageKeys.REFRESH_TOKEN);
  }

  /**
   * Save rider info
   */
  async saveRiderInfo(riderId: string, phoneNumber: string): Promise<void> {
    await this.save(SecureStorageKeys.RIDER_ID, riderId);
    await this.save(SecureStorageKeys.PHONE_NUMBER, phoneNumber);
  }

  /**
   * Get rider ID
   */
  async getRiderId(): Promise<string | null> {
    return this.get(SecureStorageKeys.RIDER_ID);
  }

  /**
   * Get phone number
   */
  async getPhoneNumber(): Promise<string | null> {
    return this.get(SecureStorageKeys.PHONE_NUMBER);
  }

  /**
   * Set biometric preference
   */
  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await this.save(SecureStorageKeys.BIOMETRIC_ENABLED, enabled.toString());
  }

  /**
   * Check if biometric is enabled
   */
  async isBiometricEnabled(): Promise<boolean> {
    const value = await this.get(SecureStorageKeys.BIOMETRIC_ENABLED);
    return value === 'true';
  }
}

export const secureStorage = new SecureStorage();

