import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  InventoryItem,
  InventoryStatus,
  operationsService,
} from "../../services/operationsService";
import { useTheme } from "../../theme/ThemeContext";
import { Icon } from "../../components/Icon";

type Props = {
  warehouseCode?: string;
  onBack: () => void;
  onItemSelect: (item: InventoryItem) => void;
  onViewFulfillment: () => void;
};

const filters: Array<{ id: InventoryStatus | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "available", label: "Healthy" },
  { id: "low", label: "Low" },
  { id: "reserved", label: "Reserved" },
  { id: "damaged", label: "Damaged" },
];

export const InventoryScreen: React.FC<Props> = ({
  warehouseCode,
  onBack,
  onItemSelect,
  onViewFulfillment,
}) => {
  const { colors } = useTheme();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<InventoryStatus | "all">("all");

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationsService.getInventory({
        warehouseCode,
        status: activeFilter,
      });
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inventory");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeFilter, warehouseCode]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.status === activeFilter);
  }, [activeFilter, items]);

  const renderItem = ({ item }: { item: InventoryItem }) => (
    <Pressable
      style={[
        styles.card,
        {
          borderColor: resolveStatusColor(item.status, colors.primary[500]),
        },
      ]}
      onPress={() => onItemSelect(item)}
    >
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemSku}>{item.sku}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: resolveStatusColor(item.status, colors.surface.tinted) },
          ]}
        >
          <Text
            style={[
              styles.statusLabel,
              { color: resolveStatusTextColor(item.status, colors.primary[900]) },
            ]}
          >
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>
      <View style={styles.metaRow}>
        <View style={styles.metaColumn}>
          <Text style={styles.metaLabel}>Available</Text>
          <Text style={styles.metaValue}>{item.quantityAvailable}</Text>
        </View>
        <View style={styles.metaColumn}>
          <Text style={styles.metaLabel}>Reserved</Text>
          <Text style={styles.metaValue}>{item.quantityReserved}</Text>
        </View>
        <View style={styles.metaColumn}>
          <Text style={styles.metaLabel}>Warehouse</Text>
          <Text style={styles.metaValue}>{item.warehouseCode}</Text>
        </View>
      </View>
      {item.temperatureBand && (
        <Text style={styles.metaCaption}>Band: {item.temperatureBand}</Text>
      )}
      <Text style={styles.metaTimestamp}>
        Updated {new Date(item.lastUpdated).toLocaleString()}
      </Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.iconButton}>
          <Icon name="chevron-left" />
        </Pressable>
        <View>
          <Text style={styles.title}>Inventory</Text>
          <Text style={styles.subtitle}>
            {warehouseCode ? `Warehouse ${warehouseCode}` : "All warehouses"}
          </Text>
        </View>
        <Pressable style={styles.iconButton} onPress={onViewFulfillment}>
          <Icon name="fulfillment" />
        </Pressable>
      </View>

      <View style={styles.filterRow}>
        {filters.map((filter) => {
          const isActive = activeFilter === filter.id;
          return (
            <Pressable
              key={filter.id}
              style={[
                styles.filterPill,
                isActive && {
                  backgroundColor: colors.primary[600],
                  borderColor: colors.primary[600],
                },
              ]}
              onPress={() => setActiveFilter(filter.id)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: isActive ? "#fff" : colors.text.secondary },
                ]}
              >
                {filter.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Syncing inventory…</Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => {
              setRefreshing(true);
              loadInventory();
            }} />
          }
          ListEmptyComponent={
            error ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>⚠️ Error loading inventory</Text>
                <Text style={styles.emptySubtext}>{error}</Text>
                <Pressable
                  style={[styles.retryButton, { backgroundColor: colors.primary[600] }]}
                  onPress={loadInventory}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>📦 No items found</Text>
                <Text style={styles.emptySubtext}>
                  {activeFilter !== "all"
                    ? `No items with status "${activeFilter}" in this warehouse.`
                    : "Adjust filters or switch warehouses to see inventory."}
                </Text>
              </View>
            )
          }
        />
      )}
    </SafeAreaView>
  );
};

const resolveStatusColor = (status: InventoryStatus, fallback: string) => {
  switch (status) {
    case "available":
      return "#DCFCE7";
    case "low":
      return "#FEF3C7";
    case "reserved":
      return "#DBEAFE";
    case "damaged":
      return "#FEE2E2";
    default:
      return fallback;
  }
};

const resolveStatusTextColor = (status: InventoryStatus, fallback: string) => {
  switch (status) {
    case "available":
      return "#15803D";
    case "low":
      return "#B45309";
    case "reserved":
      return "#1D4ED8";
    case "damaged":
      return "#B91C1C";
    default:
      return fallback;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7F9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    fontSize: 14,
    color: "#64748B",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 4,
    flexWrap: "wrap",
    gap: 8,
  },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  listContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  itemSku: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: "700",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  metaColumn: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 12,
    color: "#94A3B8",
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  metaCaption: {
    fontSize: 12,
    color: "#475569",
    marginTop: 12,
  },
  metaTimestamp: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 4,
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
});


