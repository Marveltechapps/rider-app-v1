import { apiClient } from './apiClient';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'milestone' | 'performance' | 'streak' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: string;
  progress?: number;
  target?: number;
}

export interface Achievement {
  badgeId: string;
  unlockedAt: string;
  shareUrl?: string;
}

export interface LeaderboardEntry {
  rank: number;
  riderId: string;
  riderName: string;
  score: number;
  avatar?: string;
  level: string;
  isCurrentUser: boolean;
}

export interface Leaderboard {
  type: 'daily' | 'weekly' | 'monthly';
  zone?: string;
  entries: LeaderboardEntry[];
  currentUserRank?: number;
  totalParticipants: number;
}

export interface RiderLevel {
  level: number;
  name: string; // Bronze, Silver, Gold, Platinum, Diamond
  xp: number;
  xpRequired: number;
  perks: string[];
  color: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'special';
  target: number;
  progress: number;
  reward: {
    type: 'xp' | 'money' | 'badge';
    value: number | string;
  };
  startsAt: string;
  endsAt: string;
  completed: boolean;
}

export interface Streak {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  bonusMultiplier: number;
}

class GamificationService {
  /**
   * Get rider's badges
   */
  async getBadges(): Promise<Badge[]> {
    try {
      const response = await apiClient.get<{ badges: Badge[] }>('/api/gamification/badges');
      return response.badges || [];
    } catch (error) {
      console.error('Failed to get badges:', error);
      return [];
    }
  }

  /**
   * Get rider's achievements
   */
  async getAchievements(): Promise<Achievement[]> {
    try {
      const response = await apiClient.get<{ achievements: Achievement[] }>(
        '/api/gamification/achievements'
      );
      return response.achievements || [];
    } catch (error) {
      console.error('Failed to get achievements:', error);
      return [];
    }
  }

  /**
   * Get leaderboard
   */
  async getLeaderboard(
    type: 'daily' | 'weekly' | 'monthly',
    zone?: string
  ): Promise<Leaderboard> {
    try {
      const query = zone ? `?type=${type}&zone=${zone}` : `?type=${type}`;
      const response = await apiClient.get<Leaderboard>(
        `/api/gamification/leaderboard${query}`,
        { cache: true, cacheTTL: 300 }
      );
      return response;
    } catch (error) {
      console.error('Failed to get leaderboard:', error);
      return {
        type,
        zone,
        entries: [],
        totalParticipants: 0,
      };
    }
  }

  /**
   * Get rider level info
   */
  async getRiderLevel(): Promise<RiderLevel> {
    try {
      const response = await apiClient.get<{ level: RiderLevel }>(
        '/api/gamification/level'
      );
      return response.level;
    } catch (error) {
      console.error('Failed to get rider level:', error);
      return {
        level: 1,
        name: 'Bronze',
        xp: 0,
        xpRequired: 100,
        perks: [],
        color: '#CD7F32',
      };
    }
  }

  /**
   * Get active challenges
   */
  async getChallenges(): Promise<Challenge[]> {
    try {
      const response = await apiClient.get<{ challenges: Challenge[] }>(
        '/api/gamification/challenges'
      );
      return response.challenges || [];
    } catch (error) {
      console.error('Failed to get challenges:', error);
      return [];
    }
  }

  /**
   * Get rider streak
   */
  async getStreak(): Promise<Streak> {
    try {
      const response = await apiClient.get<{ streak: Streak }>(
        '/api/gamification/streak'
      );
      return response.streak;
    } catch (error) {
      console.error('Failed to get streak:', error);
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: new Date().toISOString(),
        bonusMultiplier: 1.0,
      };
    }
  }

  /**
   * Share achievement
   */
  async shareAchievement(achievementId: string): Promise<string> {
    try {
      const response = await apiClient.post<{ shareUrl: string }>(
        `/api/gamification/achievements/${achievementId}/share`
      );
      return response.shareUrl;
    } catch (error) {
      console.error('Failed to share achievement:', error);
      throw error;
    }
  }

  /**
   * Get level perks
   */
  getLevelPerks(level: number): string[] {
    const perksMap: Record<number, string[]> = {
      1: ['Access to basic orders'],
      2: ['10% bonus on weekend deliveries'],
      3: ['Priority customer support', '15% weekend bonus'],
      4: ['Access to premium orders', '20% weekend bonus'],
      5: ['Exclusive high-value orders', 'Free insurance upgrade', '25% weekend bonus'],
    };

    return perksMap[Math.min(level, 5)] || perksMap[1];
  }

  /**
   * Get level color
   */
  getLevelColor(levelName: string): string {
    const colors: Record<string, string> = {
      Bronze: '#CD7F32',
      Silver: '#C0C0C0',
      Gold: '#FFD700',
      Platinum: '#E5E4E2',
      Diamond: '#B9F2FF',
    };
    return colors[levelName] || '#CD7F32';
  }

  /**
   * Calculate XP for delivery
   */
  calculateXP(deliveryAmount: number, deliveryTime: number, rating: number): number {
    let xp = 10; // Base XP

    // Bonus for order value
    if (deliveryAmount > 1000) xp += 5;
    if (deliveryAmount > 2000) xp += 10;

    // Bonus for speed
    if (deliveryTime < 20) xp += 15;
    else if (deliveryTime < 30) xp += 10;
    else if (deliveryTime < 40) xp += 5;

    // Rating bonus
    if (rating >= 5) xp += 10;
    else if (rating >= 4.5) xp += 5;

    return xp;
  }
}

export const gamificationService = new GamificationService();

