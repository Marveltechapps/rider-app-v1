import { authService } from '../../src/services/authService';
import { secureStorage } from '../../src/utils/secureStorage';

// Mock dependencies
jest.mock('../../src/utils/secureStorage');
jest.mock('../../src/utils/biometricAuth');
jest.mock('expo-constants');

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('sendOTP', () => {
    it('should send OTP successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'OTP sent',
          sessionId: 'session123',
        }),
      });

      const result = await authService.sendOTP('+911234567890');

      expect(result.success).toBe(true);
      expect(result.sessionId).toBe('session123');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/send-otp'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ phoneNumber: '+911234567890', userType: 'rider' }),
        })
      );
    });

    it('should throw error on failed OTP send', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Invalid phone number' }),
      });

      await expect(authService.sendOTP('invalid')).rejects.toThrow('Invalid phone number');
    });
  });

  describe('verifyOTP', () => {
    it('should verify OTP and save tokens', async () => {
      const mockResponse = {
        riderId: 'rider123',
        phoneNumber: '+911234567890',
        name: 'Test Rider',
        status: 'approved',
        tokens: {
          accessToken: 'token123',
          refreshToken: 'refresh123',
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await authService.verifyOTP('+911234567890', '123456');

      expect(result.riderId).toBe('rider123');
      expect(secureStorage.saveAuthTokens).toHaveBeenCalledWith('token123', 'refresh123');
      expect(secureStorage.saveRiderInfo).toHaveBeenCalledWith('rider123', '+911234567890');
    });
  });

  describe('validatePhoneNumber', () => {
    it('should validate valid phone number', () => {
      const result = authService.validatePhoneNumber('+911234567890');
      expect(result.isValid).toBe(true);
    });

    it('should reject invalid phone number', () => {
      const result = authService.validatePhoneNumber('123');
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should validate 10-digit local number', () => {
      const result = authService.validatePhoneNumber('9876543210');
      expect(result.isValid).toBe(true);
    });
  });

  describe('formatPhoneNumber', () => {
    it('should format Indian number correctly', () => {
      const formatted = authService.formatPhoneNumber('+919876543210');
      expect(formatted).toBe('+91 98765 43210');
    });

    it('should format local number correctly', () => {
      const formatted = authService.formatPhoneNumber('9876543210');
      expect(formatted).toBe('98765 43210');
    });
  });
});

