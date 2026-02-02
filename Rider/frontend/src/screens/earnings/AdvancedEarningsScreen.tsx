import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { apiClient } from '../../services/apiClient';

interface EarningsData {
  today: {
    earnings: number;
    deliveries: number;
    hours: number;
  };
  yesterday: {
    earnings: number;
    deliveries: number;
  };
  thisWeek: {
    earnings: number;
    deliveries: number;
  };
  lastWeek: {
    earnings: number;
    deliveries: number;
  };
  goals: {
    daily: number;
    weekly: number;
    monthly: number;
  };
  peakHours: Array<{
    hour: number;
    avgEarnings: number;
  }>;
  forecast: {
    expectedToday: number;
    expectedWeek: number;
  };
}

interface AdvancedEarningsScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
  onRequestPayout: () => void;
}

export const AdvancedEarningsScreen: React.FC<AdvancedEarningsScreenProps> = ({
  token,
  riderId,
  onBack,
  onRequestPayout,
}) => {
  const { colors } = useTheme();
  const [data, setData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEarningsData();
  }, []);

  const loadEarningsData = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<{ earnings: EarningsData }>(
        `/api/earnings/advanced?riderId=${riderId}`,
        { cache: true, cacheTTL: 300 }
      );
      setData(response.earnings);
    } catch (error) {
      console.error('Failed to load earnings data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadEarningsData();
  };

  if (loading && !data) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
            Loading earnings...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <Text style={[styles.errorText, { color: colors.error[600] }]}>
            Failed to load earnings data
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const dailyGoalProgress = (data.today.earnings / data.goals.daily) * 100;
  const hourlyRate = data.today.hours > 0 ? data.today.earnings / data.today.hours : 0;
  const growthVsYesterday = data.yesterday.earnings > 0
    ? ((data.today.earnings - data.yesterday.earnings) / data.yesterday.earnings) * 100
    : 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable onPress={onBack}>
          <Text style={[styles.backButton, { color: colors.primary[600] }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
          Advanced Earnings
        </Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Today's Earnings with Goal */}
        <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
            Today's Earnings
          </Text>
          
          <View style={styles.earningsHeader}>
            <View>
              <Text style={[styles.earningsAmount, { color: colors.primary[600] }]}>
                ₹{data.today.earnings}
              </Text>
              <Text style={[styles.earningsSubtext, { color: colors.text.secondary }]}>
                {data.today.deliveries} deliveries • {data.today.hours.toFixed(1)}h
              </Text>
            </View>
            
            <View style={styles.goalRing}>
              <Text style={[styles.goalPercent, { color: colors.primary[600] }]}>
                {Math.round(dailyGoalProgress)}%
              </Text>
              <Text style={[styles.goalLabel, { color: colors.text.secondary }]}>
                of ₹{data.goals.daily}
              </Text>
            </View>
          </View>

          <View style={[styles.progressBar, { backgroundColor: colors.background.secondary }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(dailyGoalProgress, 100)}%`,
                  backgroundColor: colors.primary[600],
                },
              ]}
            />
          </View>

          {growthVsYesterday !== 0 && (
            <View style={styles.comparison}>
              <Text style={[styles.comparisonText, { color: growthVsYesterday > 0 ? colors.success[600] : colors.error[600] }]}>
                {growthVsYesterday > 0 ? '↑' : '↓'} {Math.abs(growthVsYesterday).toFixed(1)}% vs yesterday
              </Text>
            </View>
          )}
        </View>

        {/* Earnings Metrics */}
        <View style={styles.metricsGrid}>
          <View style={[styles.metricCard, { backgroundColor: colors.background.primary }]}>
            <Text style={[styles.metricValue, { color: colors.primary[600] }]}>
              ₹{hourlyRate.toFixed(0)}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>
              per hour
            </Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: colors.background.primary }]}>
            <Text style={[styles.metricValue, { color: colors.primary[600] }]}>
              ₹{data.thisWeek.earnings}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>
              this week
            </Text>
          </View>
        </View>

        {/* Peak Hours */}
        <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
            Best Performing Hours
          </Text>
          {data.peakHours.slice(0, 5).map((peak, index) => (
            <View key={peak.hour} style={styles.peakHourItem}>
              <Text style={[styles.peakHourTime, { color: colors.text.primary }]}>
                {peak.hour}:00 - {peak.hour + 1}:00
              </Text>
              <Text style={[styles.peakHourEarnings, { color: colors.primary[600] }]}>
                ₹{peak.avgEarnings}/hr avg
              </Text>
            </View>
          ))}
        </View>

        {/* Forecast */}
        <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
            Earnings Forecast
          </Text>
          <View style={styles.forecastItem}>
            <Text style={[styles.forecastLabel, { color: colors.text.secondary }]}>
              Expected Today:
            </Text>
            <Text style={[styles.forecastValue, { color: colors.warning[600] }]}>
              ₹{data.forecast.expectedToday}
            </Text>
          </View>
          <View style={styles.forecastItem}>
            <Text style={[styles.forecastLabel, { color: colors.text.secondary }]}>
              Expected This Week:
            </Text>
            <Text style={[styles.forecastValue, { color: colors.warning[600] }]}>
              ₹{data.forecast.expectedWeek}
            </Text>
          </View>
        </View>

        {/* Payout CTA */}
        <View style={styles.ctaContainer}>
          <Pressable
            style={[styles.payoutButton, { backgroundColor: colors.primary[600] }]}
            onPress={onRequestPayout}
          >
            <Text style={styles.payoutButtonText}>💰 Request Payout</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  card: {
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  earningsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  earningsAmount: {
    fontSize: 36,
    fontWeight: '700',
  },
  earningsSubtext: {
    fontSize: 14,
    marginTop: 4,
  },
  goalRing: {
    alignItems: 'center',
  },
  goalPercent: {
    fontSize: 28,
    fontWeight: '700',
  },
  goalLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
  },
  comparison: {
    alignItems: 'center',
  },
  comparisonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  metricsGrid: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  metricCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
  },
  peakHourItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  peakHourTime: {
    fontSize: 16,
    fontWeight: '600',
  },
  peakHourEarnings: {
    fontSize: 16,
    fontWeight: '700',
  },
  forecastItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  forecastLabel: {
    fontSize: 16,
  },
  forecastValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  ctaContainer: {
    padding: 16,
  },
  payoutButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  payoutButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

