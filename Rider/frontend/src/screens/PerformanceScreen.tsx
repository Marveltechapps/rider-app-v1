import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "../components/Card";
import { EarningsChart } from "../components/EarningsChart";
import { colors, spacing, typography, borderRadius } from "../theme";
import { riderService, type RiderStats } from "../services/riderService";

interface PerformanceScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
}

export const PerformanceScreen: React.FC<PerformanceScreenProps> = ({
  token,
  riderId,
  onBack,
}) => {
  const [stats, setStats] = useState<RiderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const statsData = await riderService.getStats(token, riderId);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to load performance stats:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  const calculateEfficiencyScore = () => {
    if (!stats) return 0;

    const { completedDeliveries, cancelledDeliveries, totalDeliveries } = stats.stats;
    if (totalDeliveries === 0) return 0;

    const completionRate = (completedDeliveries / totalDeliveries) * 100;
    const cancellationRate = (cancelledDeliveries / totalDeliveries) * 100;
    
    // Efficiency score: completion rate - cancellation rate penalty
    let score = completionRate - (cancellationRate * 2);
    
    // Add rating bonus if available
    if (stats.stats.averageRating) {
      score += (stats.stats.averageRating / 5) * 20;
    }

    // Add delivery time bonus if average time is good (< 30 min)
    if (stats.stats.averageDeliveryTime && stats.stats.averageDeliveryTime < 30) {
      score += 10;
    }

    return Math.max(0, Math.min(100, Math.round(score)));
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading performance...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!stats) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Failed to load performance data</Text>
        </View>
      </SafeAreaView>
    );
  }

  const efficiencyScore = calculateEfficiencyScore();
  const completionRate =
    stats.stats.totalDeliveries > 0
      ? Math.round((stats.stats.completedDeliveries / stats.stats.totalDeliveries) * 100)
      : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Performance</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Card style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Efficiency Score</Text>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreValue}>{efficiencyScore}</Text>
            <Text style={styles.scoreUnit}>/100</Text>
          </View>
          <View
            style={[
              styles.scoreBar,
              {
                width: `${efficiencyScore}%`,
                backgroundColor:
                  efficiencyScore >= 80
                    ? colors.success[600]
                    : efficiencyScore >= 60
                    ? colors.warning[600]
                    : colors.error[600],
              },
            ]}
          />
        </Card>

        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <Text style={styles.metricValue}>{stats.stats.totalDeliveries}</Text>
            <Text style={styles.metricLabel}>Total Deliveries</Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricValue, styles.successValue]}>
              {stats.stats.completedDeliveries}
            </Text>
            <Text style={styles.metricLabel}>Completed</Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricValue, styles.errorValue]}>
              {stats.stats.cancelledDeliveries}
            </Text>
            <Text style={styles.metricLabel}>Cancelled</Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={styles.metricValue}>{completionRate}%</Text>
            <Text style={styles.metricLabel}>Completion Rate</Text>
          </Card>
        </View>

        {stats.stats.averageDeliveryTime && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Average Delivery Time</Text>
            <View style={styles.timeContainer}>
              <Text style={styles.timeValue}>{stats.stats.averageDeliveryTime}</Text>
              <Text style={styles.timeUnit}>minutes</Text>
            </View>
            <View style={styles.timeBar}>
              <View
                style={[
                  styles.timeBarFill,
                  {
                    width: `${Math.min((stats.stats.averageDeliveryTime / 60) * 100, 100)}%`,
                    backgroundColor:
                      stats.stats.averageDeliveryTime < 30
                        ? colors.success[600]
                        : stats.stats.averageDeliveryTime < 45
                        ? colors.warning[600]
                        : colors.error[600],
                  },
                ]}
              />
            </View>
          </Card>
        )}

        {stats.stats.averageRating && stats.stats.averageRating > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Rating</Text>
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingValue}>{stats.stats.averageRating.toFixed(1)}</Text>
              <Text style={styles.ratingStars}>
                {Array.from({ length: 5 }).map((_, i) =>
                  i < Math.floor(stats.stats.averageRating!) ? "⭐" : "☆"
                )}
              </Text>
              <Text style={styles.ratingCount}>
                ({stats.stats.totalRatings || 0} ratings)
              </Text>
            </View>
          </Card>
        )}

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Earnings Summary</Text>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Total Earned</Text>
            <Text style={styles.earningsValue}>
              ₹{Math.round(stats.earnings.totalEarned / 100)}
            </Text>
          </View>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Pending</Text>
            <Text style={[styles.earningsValue, styles.pendingValue]}>
              ₹{Math.round(stats.earnings.pendingAmount / 100)}
            </Text>
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Breakdown</Text>
          <View style={styles.breakdownRow}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Completion Rate</Text>
              <Text style={styles.breakdownValue}>{completionRate}%</Text>
            </View>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Cancellation Rate</Text>
              <Text style={styles.breakdownValue}>
                {stats.stats.totalDeliveries > 0
                  ? Math.round((stats.stats.cancelledDeliveries / stats.stats.totalDeliveries) * 100)
                  : 0}
                %
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  errorText: {
    ...typography.body,
    color: colors.error[600],
    textAlign: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.background.primary,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: 4,
  },
  backButtonText: {
    ...typography.bodyBold,
    color: colors.primary[600],
  },
  headerTitle: {
    ...typography.h4,
    color: colors.text.primary,
    flex: 1,
    textAlign: "center",
  },
  placeholder: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  scoreCard: {
    margin: spacing.md,
    alignItems: "center",
    padding: spacing.xl,
  },
  scoreLabel: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 8,
    borderColor: colors.primary[600],
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  scoreValue: {
    ...typography.h1,
    color: colors.primary[600],
    fontWeight: "700",
  },
  scoreUnit: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  scoreBar: {
    height: 8,
    borderRadius: borderRadius.full,
    width: "100%",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: spacing.md,
    gap: spacing.md,
  },
  metricCard: {
    width: "47%",
    alignItems: "center",
    padding: spacing.md,
  },
  metricValue: {
    ...typography.h2,
    color: colors.primary[600],
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  successValue: {
    color: colors.success[600],
  },
  errorValue: {
    color: colors.error[600],
  },
  metricLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: "center",
  },
  section: {
    margin: spacing.md,
    marginTop: 0,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: spacing.sm,
  },
  timeValue: {
    ...typography.h2,
    color: colors.text.primary,
    fontWeight: "700",
  },
  timeUnit: {
    ...typography.body,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  timeBar: {
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.full,
    overflow: "hidden",
  },
  timeBarFill: {
    height: "100%",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  ratingValue: {
    ...typography.h2,
    color: colors.text.primary,
    fontWeight: "700",
  },
  ratingStars: {
    fontSize: 24,
  },
  ratingCount: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  earningsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  earningsLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  earningsValue: {
    ...typography.bodyBold,
    color: colors.text.primary,
  },
  pendingValue: {
    color: colors.warning[600],
  },
  breakdownRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  breakdownItem: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.sm,
  },
  breakdownLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  breakdownValue: {
    ...typography.h4,
    color: colors.text.primary,
    fontWeight: "700",
  },
});

