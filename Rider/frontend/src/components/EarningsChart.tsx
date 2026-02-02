import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { colors, spacing, typography, borderRadius } from "../theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CHART_WIDTH = SCREEN_WIDTH - spacing.md * 2;
const CHART_HEIGHT = 200;

interface EarningsData {
  date: string;
  amount: number;
}

interface EarningsChartProps {
  data: EarningsData[];
  period: "daily" | "weekly" | "monthly";
}

export const EarningsChart: React.FC<EarningsChartProps> = ({ data, period }) => {
  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No earnings data available</Text>
      </View>
    );
  }

  const maxAmount = Math.max(...data.map((d) => d.amount), 0);
  const minAmount = Math.min(...data.map((d) => d.amount), 0);
  const range = maxAmount - minAmount || 1;

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        {data.map((item, index) => {
          const height = maxAmount > 0 ? (item.amount / maxAmount) * CHART_HEIGHT : 0;
          const barWidth = CHART_WIDTH / data.length - spacing.xs;

          return (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(height, 4),
                      width: barWidth,
                    },
                  ]}
                >
                  {height > 20 && (
                    <Text style={styles.barLabel}>₹{Math.round(item.amount / 100)}</Text>
                  )}
                </View>
              </View>
              <Text style={styles.dateLabel} numberOfLines={1}>
                {period === "daily"
                  ? new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  : period === "weekly"
                  ? `Week ${index + 1}`
                  : new Date(item.date).toLocaleDateString("en-US", { month: "short" })}
              </Text>
            </View>
          );
        })}
      </View>
      <View style={styles.axisLabels}>
        <Text style={styles.axisLabel}>₹0</Text>
        <Text style={styles.axisLabel}>₹{Math.round(maxAmount / 100)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: CHART_HEIGHT,
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.sm,
  },
  barContainer: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: spacing.xs / 2,
  },
  barWrapper: {
    flex: 1,
    justifyContent: "flex-end",
    width: "100%",
    alignItems: "center",
  },
  bar: {
    backgroundColor: colors.primary[600],
    borderRadius: borderRadius.sm,
    justifyContent: "flex-end",
    alignItems: "center",
    minHeight: 4,
  },
  barLabel: {
    ...typography.captionBold,
    color: colors.text.inverse,
    fontSize: 10,
    marginBottom: 2,
  },
  dateLabel: {
    ...typography.small,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    textAlign: "center",
  },
  axisLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
  },
  axisLabel: {
    ...typography.small,
    color: colors.text.tertiary,
  },
  emptyContainer: {
    height: CHART_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    ...typography.body,
    color: colors.text.secondary,
  },
});

