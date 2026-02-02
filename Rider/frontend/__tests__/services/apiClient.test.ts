import { apiClient } from '../../src/services/apiClient';
import { secureStorage } from '../../src/utils/secureStorage';
import { authService } from '../../src/services/authService';

jest.mock('../../src/utils/secureStorage');
jest.mock('../../src/services/authService');
jest.mock('expo-constants');

describe('ApiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    (secureStorage.getAuthToken as jest.Mock).mockResolvedValue('mock-token');
  });

  describe('request', () => {
    it('should make successful GET request', async () => {
      const mockData = { data: 'test' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      const result = await apiClient.get('/test');

      expect(result).toEqual(mockData);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/test'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-token',
          }),
        })
      );
    });

    it('should retry on network error', async () => {
      (global.fetch as jest.Mock)
        .mockRejectedValueOnce(new TypeError('Network request failed'))
        .mockRejectedValueOnce(new TypeError('Network request failed'))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ data: 'success' }),
        });

      const result = await apiClient.get('/test', { retry: true, maxRetries: 3 });

      expect(result.data).toBe('success');
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    it('should refresh token on 401 error', async () => {
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: async () => ({ error: 'Unauthorized' }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ data: 'success' }),
        });

      (authService.refreshToken as jest.Mock).mockResolvedValueOnce({
        accessToken: 'new-token',
      });

      const result = await apiClient.get('/test');

      expect(authService.refreshToken).toHaveBeenCalled();
      expect(result.data).toBe('success');
    });

    it('should cache GET requests', async () => {
      const mockData = { data: 'cached' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      // First call
      await apiClient.get('/test', { cache: true, cacheTTL: 60 });
      
      // Second call should use cache
      const result = await apiClient.get('/test', { cache: true, cacheTTL: 60 });

      expect(result).toEqual(mockData);
      expect(global.fetch).toHaveBeenCalledTimes(1); // Only one fetch
    });
  });

  describe('POST request', () => {
    it('should make POST request with body', async () => {
      const mockData = { success: true };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      const body = { field: 'value' };
      const result = await apiClient.post('/test', body);

      expect(result).toEqual(mockData);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/test'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(body),
        })
      );
    });
  });
});

