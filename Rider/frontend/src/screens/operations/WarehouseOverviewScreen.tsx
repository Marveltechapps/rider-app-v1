import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  WarehouseSummary,
  operationsService,
} from "../../services/operationsService";
import { useTheme } from "../../theme/ThemeContext";
import { Icon } from "../../components/Icon";

type Props = {
  currentWarehouse?: string;
  onSelectWarehouse: (code: string) => void;
  onBack: () => void;
};

export const WarehouseOverviewScreen: React.FC<Props> = ({
  currentWarehouse,
  onSelectWarehouse,
  onBack,
}) => {
  const { colors } = useTheme();
  const [warehouses, setWarehouses] = useState<WarehouseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadWarehouses = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await operationsService.getWarehouses();
        setWarehouses(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load warehouses");
      } finally {
        setLoading(false);
      }
    };
    loadWarehouses();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={onBack}>
          <Icon name="chevron-left" />
        </Pressable>
        <Text style={styles.title}>Warehouses</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Fetching warehouse health…</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContent}>
          <Text style={styles.errorTitle}>⚠️ Error</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            style={[styles.retryButton, { backgroundColor: colors.primary[600] }]}
            onPress={() => {
              setError(null);
              setLoading(true);
              operationsService.getWarehouses()
                .then(setWarehouses)
                .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
                .finally(() => setLoading(false));
            }}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      ) : warehouses.length === 0 ? (
        <View style={styles.centerContent}>
          <Text style={styles.emptyTitle}>No warehouses found</Text>
          <Text style={styles.emptyText}>No active warehouses available at this time.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {warehouses.map((warehouse) => {
            const isActive = warehouse.code === currentWarehouse;
            return (
              <Pressable
                key={warehouse.code}
                style={[
                  styles.card,
                  isActive && {
                    borderColor: colors.primary[600],
                    backgroundColor: "#F1FFF4",
                  },
                ]}
                onPress={() => onSelectWarehouse(warehouse.code)}
              >
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.cardTitle}>{warehouse.name}</Text>
                    <Text style={styles.cardSubtitle}>
                      {warehouse.region} • {warehouse.code}
                    </Text>
                  </View>
                  {isActive && (
                    <View style={[styles.activeBadge, { backgroundColor: colors.primary[100] }]}>
                      <Text style={[styles.activeBadgeText, { color: colors.primary[700] }]}>
                        Active
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.metricsRow}>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Utilization</Text>
                    <Text style={styles.metricValue}>{Math.round(warehouse.utilization * 100)}%</Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Active riders</Text>
                    <Text style={styles.metricValue}>{warehouse.activeRiders}</Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Open tasks</Text>
                    <Text style={styles.metricValue}>{warehouse.openTasks}</Text>
                  </View>
                </View>

                <View style={styles.inventoryRow}>
                  <Text style={styles.inventoryLabel}>
                    {warehouse.inventoryHealth.totalSkus} SKUs •{" "}
                    {warehouse.inventoryHealth.lowStock} low stock •{" "}
                    {warehouse.inventoryHealth.damaged} damaged
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  activeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activeBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  metric: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    color: "#94A3B8",
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  inventoryRow: {
    marginTop: 8,
  },
  inventoryLabel: {
    fontSize: 13,
    color: "#475569",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#64748B",
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#EF4444",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
});


