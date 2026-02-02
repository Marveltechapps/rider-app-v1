import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { EarningsChart } from "../components/EarningsChart";
import { colors, spacing, typography, borderRadius } from "../theme";
import { payoutService, type Payout } from "../services/payoutService";

interface EarningsScreenProps {
  token: string;
  riderId: string;
  onRequestPayout: () => void;
  onBack: () => void;
  onViewTransactionHistory?: () => void;
}

type Period = "daily" | "weekly" | "monthly";

export const EarningsScreen: React.FC<EarningsScreenProps> = ({
  token,
  riderId,
  onRequestPayout,
  onBack,
  onViewTransactionHistory,
}) => {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>("weekly");
  const [totalEarned, setTotalEarned] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const payoutList = await payoutService.getPayouts(token, 50);
      setPayouts(payoutList);

      // Calculate totals
      const completed = payoutList.filter((p) => p.status === "completed");
      const pending = payoutList.filter(
        (p) => p.status === "pending" || p.status === "approved" || p.status === "processing"
      );

      const total = completed.reduce((sum, p) => sum + p.amount, 0);
      const pendingTotal = pending.reduce((sum, p) => sum + p.amount, 0);

      setTotalEarned(total);
      setPendingAmount(pendingTotal);
    } catch (error) {
      console.error("Failed to load earnings:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Generate chart data based on period
  const getChartData = () => {
    const now = new Date();
    const data: Array<{ date: string; amount: number }> = [];

    if (period === "daily") {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dayPayouts = payouts.filter((p) => {
          const payoutDate = new Date(p.periodEnd);
          return payoutDate.toDateString() === date.toDateString() && p.status === "completed";
        });
        const amount = dayPayouts.reduce((sum, p) => sum + p.amount, 0);
        data.push({ date: date.toISOString(), amount });
      }
    } else if (period === "weekly") {
      // Last 4 weeks
      for (let i = 3; i >= 0; i--) {
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        const weekPayouts = payouts.filter((p) => {
          const payoutDate = new Date(p.periodEnd);
          return payoutDate >= weekStart && payoutDate <= weekEnd && p.status === "completed";
        });
        const amount = weekPayouts.reduce((sum, p) => sum + p.amount, 0);
        data.push({ date: weekEnd.toISOString(), amount });
      }
    } else {
      // Last 6 months
      for (let i = 5; i >= 0; i--) {
        const month = new Date(now);
        month.setMonth(month.getMonth() - i);
        const monthPayouts = payouts.filter((p) => {
          const payoutDate = new Date(p.periodEnd);
          return (
            payoutDate.getMonth() === month.getMonth() &&
            payoutDate.getFullYear() === month.getFullYear() &&
            p.status === "completed"
          );
        });
        const amount = monthPayouts.reduce((sum, p) => sum + p.amount, 0);
        data.push({ date: month.toISOString(), amount });
      }
    }

    return data;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return colors.success[600];
      case "pending":
        return colors.warning[600];
      case "approved":
      case "processing":
        return colors.info?.[600] || colors.primary[600];
      case "rejected":
        return colors.error[600];
      default:
        return colors.gray[600];
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading earnings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Earnings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>Total Earned</Text>
              <Text style={styles.summaryValue}>₹{Math.round(totalEarned / 100)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View>
              <Text style={styles.summaryLabel}>Pending</Text>
              <Text style={[styles.summaryValue, styles.pendingValue]}>
                ₹{Math.round(pendingAmount / 100)}
              </Text>
            </View>
          </View>
        </Card>

        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Earnings Trend</Text>
            <View style={styles.periodSelector}>
              {(["daily", "weekly", "monthly"] as Period[]).map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setPeriod(p)}
                  style={[
                    styles.periodButton,
                    period === p && styles.periodButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.periodButtonText,
                      period === p && styles.periodButtonTextActive,
                    ]}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <EarningsChart data={getChartData()} period={period} />
        </Card>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <View style={styles.sectionActions}>
              {onViewTransactionHistory && (
                <Button
                  title="View All"
                  onPress={onViewTransactionHistory}
                  variant="outline"
                  size="sm"
                  style={styles.viewAllButton}
                  accessibilityLabel="View all transactions"
                  accessibilityHint="Double tap to view complete transaction history"
                />
              )}
              <Button
                title="Request Payout"
                onPress={onRequestPayout}
                variant="primary"
                size="sm"
                style={styles.requestButton}
                accessibilityLabel="Request payout"
                accessibilityHint="Double tap to request a payout"
              />
            </View>
          </View>

          {payouts.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No payout history</Text>
              <Text style={styles.emptySubtext}>
                Your earnings will appear here after payouts
              </Text>
            </Card>
          ) : (
            payouts.slice(0, 10).map((payout) => (
              <Card key={payout._id} style={styles.payoutCard}>
                <View style={styles.payoutHeader}>
                  <View>
                    <Text style={styles.payoutNumber}>#{payout.payoutNumber}</Text>
                    <Text style={styles.payoutPeriod}>
                      {new Date(payout.periodStart).toLocaleDateString()} -{" "}
                      {new Date(payout.periodEnd).toLocaleDateString()}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(payout.status) },
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {payout.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={styles.payoutAmount}>
                  <Text style={styles.amountLabel}>Amount</Text>
                  <Text style={styles.amountValue}>₹{Math.round(payout.amount / 100)}</Text>
                </View>
                {payout.breakdown && (
                  <View style={styles.breakdown}>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>Base:</Text>
                      <Text style={styles.breakdownValue}>
                        ₹{Math.round(payout.breakdown.baseEarnings / 100)}
                      </Text>
                    </View>
                    {payout.breakdown.incentives > 0 && (
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Incentives:</Text>
                        <Text style={[styles.breakdownValue, styles.incentiveValue]}>
                          +₹{Math.round(payout.breakdown.incentives / 100)}
                        </Text>
                      </View>
                    )}
                    {payout.breakdown.penalties > 0 && (
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Penalties:</Text>
                        <Text style={[styles.breakdownValue, styles.penaltyValue]}>
                          -₹{Math.round(payout.breakdown.penalties / 100)}
                        </Text>
                      </View>
                    )}
                    {payout.breakdown.tax > 0 && (
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Tax:</Text>
                        <Text style={styles.breakdownValue}>
                          -₹{Math.round(payout.breakdown.tax / 100)}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
                <Text style={styles.payoutDate}>
                  {payout.status === "completed" && payout.completedAt
                    ? `Completed: ${new Date(payout.completedAt).toLocaleDateString()}`
                    : `Requested: ${new Date(payout.requestedAt).toLocaleDateString()}`}
                </Text>
              </Card>
            ))
          )}
        </View>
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
  summaryCard: {
    margin: spacing.md,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border.light,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: "700",
  },
  pendingValue: {
    color: colors.warning[600],
  },
  chartCard: {
    margin: spacing.md,
    marginTop: 0,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  chartTitle: {
    ...typography.h4,
    color: colors.text.primary,
  },
  periodSelector: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  periodButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  periodButtonActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  periodButtonText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  periodButtonTextActive: {
    color: colors.text.inverse,
    fontWeight: "600",
  },
  section: {
    padding: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text.primary,
  },
  sectionActions: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center",
  },
  viewAllButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  requestButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  emptyCard: {
    alignItems: "center",
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.bodyBold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  payoutCard: {
    marginBottom: spacing.md,
  },
  payoutHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.sm,
  },
  payoutNumber: {
    ...typography.bodyBold,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  payoutPeriod: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    ...typography.captionBold,
    color: colors.text.inverse,
    fontSize: 10,
  },
  payoutAmount: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  amountLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  amountValue: {
    ...typography.h3,
    color: colors.primary[600],
    fontWeight: "700",
  },
  breakdown: {
    marginBottom: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  breakdownLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  breakdownValue: {
    ...typography.caption,
    color: colors.text.primary,
  },
  incentiveValue: {
    color: colors.success[600],
  },
  penaltyValue: {
    color: colors.error[600],
  },
  payoutDate: {
    ...typography.small,
    color: colors.text.tertiary,
  },
});

