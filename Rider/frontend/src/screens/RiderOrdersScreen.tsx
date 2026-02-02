import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import {
  getRiderOrders,
  type Order,
} from "../services/orderService";
import { WebSocketClient, type ConnectionState } from "../services/websocket";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  riderId: string;
  token: string;
  onOrderSelect: (orderId: string) => void;
};

const statusLabels: Record<string, string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  assigned: "Assigned",
  picked: "Picked",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const getStatusColor = (status: string, colors: any): string => {
  const colorMap: Record<string, string> = {
    placed: colors.info[500],
    confirmed: colors.secondary[500],
    assigned: colors.secondary[600],
    picked: colors.warning[500],
    out_for_delivery: colors.primary[600],
    delivered: colors.primary[700],
    cancelled: colors.error[500],
  };
  return colorMap[status] || colors.gray[500];
};

export const RiderOrdersScreen: React.FC<Props> = ({
  riderId,
  token,
  onOrderSelect,
}) => {
  const { colors } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string | undefined>(undefined);
  const [wsState, setWsState] = useState<ConnectionState>("disconnected");
  const wsClientRef = useRef<WebSocketClient | null>(null);

  const fetchOrders = async () => {
    try {
      const orderData = await getRiderOrders(riderId, token, filter);
      setOrders(orderData);
    } catch (error) {
      console.error("[RiderOrders] Failed to fetch orders:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchOrders();

    // Setup WebSocket connection for real-time order assignments
    const wsClient = new WebSocketClient(riderId);
    wsClientRef.current = wsClient;

    wsClient.on({
      onOrderAssignment: (message) => {
        console.log("[RiderOrders] ✅ New order assignment received:", message);
        // Refresh orders when new assignment received
        fetchOrders();
      },
      onOrderUpdate: (message) => {
        console.log("[RiderOrders] 📦 Order update received:", message);
        // Update orders when status changes
        if (message.type === "order_update") {
          fetchOrders();
        }
      },
      onConnect: () => {
        console.log("[RiderOrders] ✅ WebSocket connected successfully");
        setWsState("connected");
      },
      onDisconnect: () => {
        console.log("[RiderOrders] ⚠️ WebSocket disconnected");
        setWsState("disconnected");
      },
      onError: (error) => {
        console.error("[RiderOrders] ❌ WebSocket error:", error);
        setWsState("error");
        
        // Log detailed stats for debugging
        const stats = wsClient.getStats();
        console.error("[RiderOrders] WebSocket stats:", stats);
      },
      onStateChange: (state) => {
        console.log(`[RiderOrders] WebSocket state changed to: ${state}`);
        setWsState(state);
      },
    });

    // Connect WebSocket
    console.log("[RiderOrders] Initializing WebSocket connection...");
    wsClient.connect();

    // Fallback polling (slower, only if WebSocket fails or is disconnected)
    const fallbackInterval = setInterval(() => {
      const isConnected = wsClient.isConnected();
      const currentState = wsClient.getState();
      
      if (!isConnected && currentState !== "connecting" && currentState !== "reconnecting") {
        console.log("[RiderOrders] WebSocket not connected, using fallback polling");
        fetchOrders();
      }
    }, 30000); // Poll every 30 seconds as fallback

    return () => {
      console.log("[RiderOrders] Cleaning up WebSocket connection");
      clearInterval(fallbackInterval);
      wsClient.disconnect();
      wsClientRef.current = null;
    };
  }, [riderId, token, filter]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const renderOrderItem = ({ item }: { item: Order }) => {
    const statusColor = getStatusColor(item.status, colors);
    return (
      <Pressable
        style={[styles.orderCard, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}
        onPress={() => onOrderSelect(item._id)}
      >
        <View style={styles.orderHeader}>
          <Text style={[styles.orderNumber, { color: colors.text.primary }]} allowFontScaling={true}>{item.orderNumber}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: statusColor + "20" },
                    ]}
                  >
                    <Text style={[styles.statusText, { color: statusColor }]} allowFontScaling={true}>
                      {statusLabels[item.status]}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.addressText, { color: colors.text.secondary }]} allowFontScaling={true}>
                  {item.delivery.address.addressLine1}, {item.delivery.address.city}
                </Text>
                <Text style={[styles.itemCount, { color: colors.text.secondary }]} allowFontScaling={true}>
                  {item.items.length} item{item.items.length !== 1 ? "s" : ""} • ₹{item.pricing.total}
                </Text>
                {item.payment.method === "cod" && (
                  <View style={[styles.codBadge, { backgroundColor: colors.warning[100] }]}>
                    <Text style={[styles.codText, { color: colors.warning[800] }]} allowFontScaling={true}>Cash on Delivery</Text>
                  </View>
                )}
                <Text style={[styles.orderTime, { color: colors.text.tertiary }]} allowFontScaling={true}>
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background.tertiary }]}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]} allowFontScaling={true}>Loading orders...</Text>
      </View>
    );
  }

  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  );
  const completedOrders = orders.filter(
    (o) => ["delivered", "cancelled"].includes(o.status)
  );

  // Connection status indicator
  const getConnectionStatusColor = () => {
    switch (wsState) {
      case "connected":
        return colors.primary[600];
      case "connecting":
      case "reconnecting":
        return colors.warning[500];
      case "error":
      case "disconnected":
        return colors.error[500];
      default:
        return colors.gray[500];
    }
  };

  const getConnectionStatusText = () => {
    switch (wsState) {
      case "connected":
        return "Connected";
      case "connecting":
        return "Connecting...";
      case "reconnecting":
        return "Reconnecting...";
      case "error":
        return "Connection Error";
      case "disconnected":
        return "Disconnected";
      default:
        return "Unknown";
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.tertiary }]}>
      {/* WebSocket Connection Status Indicator */}
      {wsState !== "connected" && (
        <View style={[styles.connectionStatusBar, { backgroundColor: getConnectionStatusColor() + "20", borderBottomColor: colors.border.light }]}>
          <View style={[styles.connectionStatusDot, { backgroundColor: getConnectionStatusColor() }]} />
                  <Text style={[styles.connectionStatusText, { color: getConnectionStatusColor() }]} allowFontScaling={true}>
                    {getConnectionStatusText()}
                  </Text>
        </View>
      )}
      <View style={[styles.filterBar, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable
          style={[
            styles.filterButton,
            !filter && { backgroundColor: colors.primary[600] },
          ]}
          onPress={() => setFilter(undefined)}
        >
          <Text
            style={[
              styles.filterText,
              { color: filter ? colors.text.secondary : colors.text.inverse },
              !filter && styles.filterTextActive,
            ]}
          >
            All ({orders.length})
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.filterButton,
            filter === "assigned" && { backgroundColor: colors.primary[600] },
          ]}
          onPress={() => setFilter("assigned")}
        >
          <Text
            style={[
              styles.filterText,
              { color: filter === "assigned" ? colors.text.inverse : colors.text.secondary },
              filter === "assigned" && styles.filterTextActive,
            ]}
          >
            Active ({activeOrders.length})
          </Text>
        </Pressable>
      </View>
      <FlatList
        data={filter === "assigned" ? activeOrders : orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
                    <Text style={[styles.emptyText, { color: colors.text.secondary }]} allowFontScaling={true}>No orders assigned</Text>
                    <Text style={[styles.emptySubtext, { color: colors.text.tertiary }]} allowFontScaling={true}>
                      New orders will appear here when assigned to you
                    </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  filterBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "500",
  },
  filterTextActive: {
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
  },
  orderCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: "700",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  addressText: {
    fontSize: 14,
    marginBottom: 4,
  },
  itemCount: {
    fontSize: 14,
    marginBottom: 8,
  },
  codBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  codText: {
    fontSize: 12,
    fontWeight: "600",
  },
  orderTime: {
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
  },
  connectionStatusBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  connectionStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectionStatusText: {
    fontSize: 12,
    fontWeight: "600",
  },
});

