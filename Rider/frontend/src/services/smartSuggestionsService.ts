import { apiClient } from './apiClient';

export interface ShiftSuggestion {
  startTime: string;
  endTime: string;
  zone: string;
  expectedEarnings: number;
  expectedOrders: number;
  demandLevel: 'low' | 'medium' | 'high' | 'very_high';
  confidence: number; // 0-100
  reason: string;
}

export interface DemandForecast {
  hour: number;
  demandLevel: number; // 0-100
  avgEarningsPerHour: number;
  avgOrdersPerHour: number;
}

export interface EarningsPrediction {
  date: string;
  shiftHours: number;
  predictedEarnings: number;
  confidence: number;
  factors: string[];
}

class SmartSuggestionsService {
  /**
   * Get shift suggestions for today
   */
  async getShiftSuggestions(riderId: string): Promise<ShiftSuggestion[]> {
    try {
      const response = await apiClient.get<{ suggestions: ShiftSuggestion[] }>(
        `/api/smart/shift-suggestions?riderId=${riderId}`,
        { cache: true, cacheTTL: 1800 } // Cache for 30 minutes
      );
      return response.suggestions || [];
    } catch (error) {
      console.error('Failed to get shift suggestions:', error);
      return [];
    }
  }

  /**
   * Get demand forecast for next 24 hours
   */
  async getDemandForecast(zone: string): Promise<DemandForecast[]> {
    try {
      const response = await apiClient.get<{ forecast: DemandForecast[] }>(
        `/api/smart/demand-forecast?zone=${zone}`,
        { cache: true, cacheTTL: 1800 }
      );
      return response.forecast || [];
    } catch (error) {
      console.error('Failed to get demand forecast:', error);
      return [];
    }
  }

  /**
   * Get earnings prediction
   */
  async getEarningsPrediction(
    riderId: string,
    date: string,
    shiftHours: number
  ): Promise<EarningsPrediction | null> {
    try {
      const response = await apiClient.post<{ prediction: EarningsPrediction }>(
        '/api/smart/earnings-prediction',
        {
          riderId,
          date,
          shiftHours,
        }
      );
      return response.prediction;
    } catch (error) {
      console.error('Failed to get earnings prediction:', error);
      return null;
    }
  }

  /**
   * Get best time to work suggestion
   */
  async getBestTimeToWork(riderId: string): Promise<{
    hour: number;
    reason: string;
    expectedEarnings: number;
  } | null> {
    try {
      const response = await apiClient.get<any>(
        `/api/smart/best-time?riderId=${riderId}`,
        { cache: true, cacheTTL: 3600 }
      );
      return response.bestTime;
    } catch (error) {
      console.error('Failed to get best time:', error);
      return null;
    }
  }

  /**
   * Get zone recommendations
   */
  async getZoneRecommendations(currentLocation: {
    lat: number;
    lng: number;
  }): Promise<
    Array<{
      zone: string;
      distance: number;
      demandLevel: number;
      avgEarnings: number;
    }>
  > {
    try {
      const response = await apiClient.post<{ zones: any[] }>(
        '/api/smart/zone-recommendations',
        {
          currentLocation,
        }
      );
      return response.zones || [];
    } catch (error) {
      console.error('Failed to get zone recommendations:', error);
      return [];
    }
  }

  /**
   * Get optimal break time suggestion
   */
  getBreakTimeSuggestion(hoursWorked: number): {
    shouldTakeBreak: boolean;
    reason: string;
  } {
    if (hoursWorked >= 4) {
      return {
        shouldTakeBreak: true,
        reason: 'You\'ve been working for 4+ hours. Take a 15-minute break.',
      };
    }

    if (hoursWorked >= 2) {
      return {
        shouldTakeBreak: true,
        reason: 'Consider taking a short break to stay refreshed.',
      };
    }

    return {
      shouldTakeBreak: false,
      reason: '',
    };
  }

  /**
   * Calculate demand level description
   */
  getDemandLevelDescription(level: string): { emoji: string; text: string; color: string } {
    const descriptions: Record<string, { emoji: string; text: string; color: string }> = {
      low: { emoji: '😴', text: 'Low Demand', color: '#6B7280' },
      medium: { emoji: '👍', text: 'Moderate Demand', color: '#F59E0B' },
      high: { emoji: '🔥', text: 'High Demand', color: '#EF4444' },
      very_high: { emoji: '💥', text: 'Very High Demand!', color: '#DC2626' },
    };

    return descriptions[level] || descriptions.low;
  }
}

export const smartSuggestionsService = new SmartSuggestionsService();

