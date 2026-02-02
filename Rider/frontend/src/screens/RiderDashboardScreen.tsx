import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { colors, spacing, typography, borderRadius } from "../theme";
import Constants from "expo-constants";
import { useTheme } from "../theme/ThemeContext";
import { Icon } from "../components/Icon";
import type { IconSymbol } from "../theme/iconography";

const getApiBaseUrl = () => {
  const expoExtra = Constants.expoConfig?.extra as
    | { apiBaseUrl?: string }
    | undefined;
  return (
    expoExtra?.apiBaseUrl ??
    process.env.EXPO_PUBLIC_API_BASE_URL ??
    "http://localhost:5001"
  );
};

interface RiderDashboardScreenProps {
  rider: {
    riderId: string;
    name: string;
    phoneNumber: string;
    status: string;
    availability: string;
    currentShift?: {
      shiftId: string;
      warehouseCode: string;
      startedAt: string;
    };
    stats: {
      totalDeliveries: number;
      completedDeliveries: number;
    };
    earnings: {
      totalEarned: number;
      pendingAmount: number;
    };
  };
  onStartShift: () => void;
  onEndShift: () => void;
  onToggleAvailability: () => void;
  onViewOrders: () => void;
  onViewEarnings: () => void;
  onViewProfile: () => void;
  onReportIncident: () => void;
  onOpenSupport: () => void;
  onViewAdvancedEarnings: () => void;
  onViewInstantPayout: () => void;
  onViewGamification: () => void;
  onViewLeaderboard: () => void;
  onViewLevels: () => void;
  onViewAnalytics: () => void;
  onViewHeatmap: () => void;
  onViewInventory: () => void;
  onViewFulfillment: () => void;
  onViewWarehouses: () => void;
}

export const RiderDashboardScreen: React.FC<RiderDashboardScreenProps> = ({
  rider,
  onStartShift,
  onEndShift,
  onToggleAvailability,
  onViewOrders,
  onViewEarnings,
  onViewProfile,
  onReportIncident,
  onOpenSupport,
  onViewAdvancedEarnings,
  onViewInstantPayout,
  onViewGamification,
  onViewLeaderboard,
  onViewLevels,
  onViewAnalytics,
  onViewHeatmap,
  onViewInventory,
  onViewFulfillment,
  onViewWarehouses,
}) => {
  const { colors: themeColors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [todayStats, setTodayStats] = useState({
    deliveries: 0,
    earnings: 0,
    avgTime: 0,
  });
  const heroScale = useRef(new Animated.Value(0.94)).current;

  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh stats
    setTimeout(() => setRefreshing(false), 1000);
  };

  const isShiftActive = !!rider.currentShift;
  const isAvailable = rider.availability === "available";

  useEffect(() => {
    Animated.spring(heroScale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 6,
      tension: 80,
    }).start();
  }, [heroScale]);

  const tools: Array<{ label: string; icon: IconSymbol; action: () => void }> = [
    { label: "Profile", icon: "profile", action: onViewProfile },
    { label: "Support", icon: "support", action: onOpenSupport },
    { label: "Incident", icon: "alert", action: onReportIncident },
    { label: "Instant Payout", icon: "wallet", action: onViewInstantPayout },
    { label: "Advanced Earnings", icon: "chart", action: onViewAdvancedEarnings },
    { label: "Achievements", icon: "trophy", action: onViewGamification },
    { label: "Leaderboard", icon: "crown", action: onViewLeaderboard },
    { label: "Levels", icon: "target", action: onViewLevels },
    { label: "Performance", icon: "pulse", action: onViewAnalytics },
    { label: "Heatmap", icon: "map", action: onViewHeatmap },
    { label: "Inventory", icon: "inventory", action: onViewInventory },
    { label: "Fulfillment", icon: "fulfillment", action: onViewFulfillment },
    { label: "Warehouses", icon: "warehouse", action: onViewWarehouses },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Animated.View
          style={[
            styles.hero,
            {
              backgroundColor: themeColors.primary[600],
              shadowColor: themeColors.overlay.black,
              transform: [{ scale: heroScale }],
            },
          ]}
        >
          <View style={styles.heroRow}>
            <View>
              <Text style={styles.heroGreeting} allowFontScaling={true}>Hello, {rider.name} 👋</Text>
              <Text style={styles.heroSubtitle} allowFontScaling={true}>
                {isShiftActive ? "Shift Active" : "Ready for your next shift?"}
              </Text>
            </View>
            <View style={styles.heroBadge}>
              <Icon name="shield" size={18} color={themeColors.text.inverse} />
              <Text style={styles.heroBadgeText} allowFontScaling={true}>{rider.status.toUpperCase()}</Text>
            </View>
          </View>
          <View style={styles.heroStatsRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel} allowFontScaling={true}>Deliveries</Text>
              <Text style={styles.heroStatValue} allowFontScaling={true}>{rider.stats.completedDeliveries}</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel} allowFontScaling={true}>Pending (₹)</Text>
              <Text style={styles.heroStatValue} allowFontScaling={true}>{rider.earnings.pendingAmount}</Text>
            </View>
          </View>
          <Button
            title={isShiftActive ? "Manage Orders" : "Start Shift"}
            icon={isShiftActive ? "orders" : "pulse"}
            variant="ghost"
            onPress={isShiftActive ? onViewOrders : onStartShift}
            style={styles.heroButton}
            textStyle={styles.heroButtonText}
          />
        </Animated.View>

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{rider.stats.totalDeliveries}</Text>
            <Text style={styles.statLabel}>Total Deliveries</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>₹{rider.earnings.totalEarned}</Text>
            <Text style={styles.statLabel}>Total Earned</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{todayStats.deliveries}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>₹{todayStats.earnings}</Text>
            <Text style={styles.statLabel}>Today's Earnings</Text>
          </Card>
        </View>

        {isShiftActive ? (
          <Card style={styles.shiftCard}>
            <View style={styles.shiftHeader}>
              <View>
                <Text style={styles.shiftTitle}>Active Shift</Text>
                <Text style={styles.shiftWarehouse}>
                  {rider.currentShift?.warehouseCode}
                </Text>
                <Text style={styles.shiftTime}>
                  Started: {rider.currentShift?.startedAt
                    ? new Date(rider.currentShift.startedAt).toLocaleTimeString()
                    : ""}
                </Text>
              </View>
            </View>

            <View style={styles.availabilityToggle}>
              <Text style={styles.availabilityLabel}>Available for Orders</Text>
              <View
                style={[
                  styles.availabilityIndicator,
                  isAvailable && styles.availabilityIndicatorActive,
                ]}
              >
                <Text style={styles.availabilityText}>
                  {isAvailable ? "ON" : "OFF"}
                </Text>
              </View>
            </View>

            <Button
              title={isAvailable ? "Go Offline" : "Go Online"}
              onPress={onToggleAvailability}
              variant={isAvailable ? "secondary" : "primary"}
              fullWidth
              style={{ marginBottom: spacing.sm }}
            />

            <Button
              title="End Shift"
              onPress={onEndShift}
              variant="danger"
              fullWidth
            />
          </Card>
        ) : (
          <Card style={styles.shiftCard}>
            <Text style={styles.shiftTitle}>Start Your Shift</Text>
            <Text style={styles.shiftSubtitle}>
              Begin accepting delivery orders
            </Text>
            <Button
              title="Start Shift"
              onPress={onStartShift}
              fullWidth
              disabled={rider.status !== "approved"}
            />
          </Card>
        )}

        <Card style={styles.quickActions} variant="tinted" elevation={0}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <Button
              title="Orders"
              icon="orders"
              onPress={onViewOrders}
              variant="outline"
              style={styles.actionButton}
            />
            <Button
              title="Earnings"
              icon="earnings"
              onPress={onViewEarnings}
              variant="outline"
              style={styles.actionButton}
            />
          </View>
        </Card>

        <Card style={styles.toolsCard} elevation={0} variant="muted">
          <Text style={styles.sectionTitle}>More Tools</Text>
          <View style={styles.toolsGrid}>
            {tools.map((tool) => (
              <Pressable
                key={tool.label}
                style={styles.toolButton}
                onPress={tool.action}
              >
                <Icon name={tool.icon as IconSymbol} color={themeColors.primary[600]} />
                <Text style={styles.toolLabel}>{tool.label}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={styles.earningsCard}>
          <View style={styles.earningsHeader}>
            <Text style={styles.earningsTitle}>Earnings Summary</Text>
            <Text style={styles.earningsTotal}>
              ₹{rider.earnings.totalEarned + rider.earnings.pendingAmount}
            </Text>
          </View>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Paid</Text>
            <Text style={styles.earningsValue}>₹{rider.earnings.totalEarned}</Text>
          </View>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Pending</Text>
            <Text style={styles.earningsValuePending}>
              ₹{rider.earnings.pendingAmount}
            </Text>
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
  hero: {
    margin: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    shadowOpacity: 0.15,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.lg,
  },
  heroGreeting: {
    ...typography.h4,
    color: colors.text.inverse,
  },
  heroSubtitle: {
    ...typography.body,
    color: "rgba(255,255,255,0.9)",
    marginTop: spacing.xs / 2,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs / 2,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  heroBadgeText: {
    ...typography.captionBold,
    color: colors.text.inverse,
  },
  heroStatsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  heroStat: {
    flex: 1,
    marginRight: spacing.sm,
  },
  heroStatLabel: {
    ...typography.caption,
    color: "rgba(255,255,255,0.85)",
  },
  heroStatValue: {
    ...typography.h3,
    color: colors.text.inverse,
  },
  heroButton: {
    borderColor: "rgba(255,255,255,0.3)",
  },
  heroButtonText: {
    color: colors.text.inverse,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.lg,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  greeting: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.gray[100],
  },
  statusBadgeActive: {
    backgroundColor: colors.primary[100],
  },
  statusText: {
    ...typography.captionBold,
    color: colors.gray[600],
  },
  statusTextActive: {
    color: colors.primary[700],
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: spacing.md,
    gap: spacing.md,
  },
  statCard: {
    width: "47%",
    alignItems: "center",
  },
  statValue: {
    ...typography.h2,
    color: colors.primary[600],
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: "center",
  },
  shiftCard: {
    margin: spacing.md,
  },
  shiftHeader: {
    marginBottom: spacing.md,
  },
  shiftTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  shiftSubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  shiftWarehouse: {
    ...typography.bodyBold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  shiftTime: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  availabilityToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  availabilityLabel: {
    ...typography.body,
    color: colors.text.primary,
  },
  availabilityIndicator: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.gray[200],
  },
  availabilityIndicatorActive: {
    backgroundColor: colors.primary[600],
  },
  availabilityText: {
    ...typography.captionBold,
    color: colors.gray[600],
  },
  quickActions: {
    margin: spacing.md,
  },
  toolsCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  toolsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  toolButton: {
    flexBasis: "47%",
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  toolIcon: {
    fontSize: 20,
    marginBottom: spacing.xs,
  },
  toolLabel: {
    ...typography.captionBold,
    color: colors.text.primary,
    textAlign: "center",
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  actionsGrid: {
    flexDirection: "row",
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  earningsCard: {
    margin: spacing.md,
    marginBottom: spacing.xl,
  },
  earningsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  earningsTitle: {
    ...typography.h4,
    color: colors.text.primary,
  },
  earningsTotal: {
    ...typography.h3,
    color: colors.primary[600],
    fontWeight: "700",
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
  earningsValuePending: {
    ...typography.bodyBold,
    color: colors.warning[600],
  },
});

