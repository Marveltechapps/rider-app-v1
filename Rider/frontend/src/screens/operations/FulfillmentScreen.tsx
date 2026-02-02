import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  FulfillmentTask,
  operationsService,
} from "../../services/operationsService";
import { useTheme } from "../../theme/ThemeContext";
import { Icon } from "../../components/Icon";

type Props = {
  riderId: string;
  warehouseCode?: string;
  onBack: () => void;
  onOpenOrder: (orderId: string) => void;
};

const priorityColors: Record<FulfillmentTask["priority"], string> = {
  high: "#F97316",
  medium: "#2563EB",
  low: "#64748B",
};

const statusChips: Record<FulfillmentTask["status"], string> = {
  pending: "#F97316",
  in_progress: "#0EA5E9",
  blocked: "#B91C1C",
  complete: "#10B981",
};

export const FulfillmentScreen: React.FC<Props> = ({
  warehouseCode,
  onBack,
  onOpenOrder,
  riderId,
}) => {
  const { colors } = useTheme();
  const [tasks, setTasks] = useState<FulfillmentTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationsService.getFulfillmentTasks(warehouseCode);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load fulfillment tasks");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [warehouseCode]);

  const handleAdvance = async (task: FulfillmentTask) => {
    try {
      const updated = await operationsService.advanceFulfillmentTask(task.id);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (error) {
      Alert.alert(
        "Unable to update",
        error instanceof Error ? error.message : "Failed to update task status"
      );
    }
  };

  const renderItem = ({ item }: { item: FulfillmentTask }) => (
    <Pressable style={styles.taskCard} onPress={() => onOpenOrder(item.orderId)}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.orderId}>{item.orderId}</Text>
          <Text style={styles.customerName}>{item.customerName}</Text>
        </View>
        <View
          style={[
            styles.priorityDot,
            { backgroundColor: priorityColors[item.priority] },
          ]}
        />
      </View>
      <Text style={styles.address}>{item.addressSummary}</Text>
      <View style={styles.statusRow}>
        <View
          style={[
            styles.statusChip,
            { backgroundColor: `${statusChips[item.status]}20` },
          ]}
        >
          <Text
            style={[
              styles.statusChipLabel,
              { color: statusChips[item.status] },
            ]}
          >
            {item.status.replace("_", " ")}
          </Text>
        </View>
        <Text style={styles.metaText}>ETA {item.etaMinutes}m</Text>
        <Text style={styles.metaText}>Warehouse {item.warehouseCode}</Text>
      </View>
      {item.notes && <Text style={styles.notes}>{item.notes}</Text>}
      {item.status !== "complete" && (
        <Pressable
          style={[
            styles.advanceButton,
            { backgroundColor: colors.primary[600] },
          ]}
          onPress={() => handleAdvance(item)}
        >
          <Text style={styles.advanceText}>Advance task</Text>
        </Pressable>
      )}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={onBack}>
          <Icon name="chevron-left" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Fulfillment Queue</Text>
          <Text style={styles.subtitle}>
            {warehouseCode ? `Warehouse ${warehouseCode}` : "All warehouses"} • Rider {riderId}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading fulfillment tasks…</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadTasks();
              }}
            />
          }
          renderItem={renderItem}
          ListEmptyComponent={
            error ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>⚠️ Error loading tasks</Text>
                <Text style={styles.emptySubtitle}>{error}</Text>
                <Pressable
                  style={[styles.retryButton, { backgroundColor: colors.primary[600] }]}
                  onPress={loadTasks}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>All caught up! 🎉</Text>
                <Text style={styles.emptySubtitle}>
                  No pending fulfillment actions for this warehouse.
                </Text>
              </View>
            )
          }
        />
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
  subtitle: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 4,
  },
  listContent: {
    padding: 16,
  },
  taskCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  customerName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  priorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  address: {
    marginTop: 8,
    fontSize: 14,
    color: "#475569",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    flexWrap: "wrap",
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusChipLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  metaText: {
    fontSize: 12,
    color: "#94A3B8",
  },
  notes: {
    marginTop: 12,
    fontSize: 13,
    color: "#475569",
  },
  advanceButton: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  advanceText: {
    color: "#fff",
    fontWeight: "600",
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
  emptyState: {
    padding: 32,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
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
});


