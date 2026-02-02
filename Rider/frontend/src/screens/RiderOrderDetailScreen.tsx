import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import {
  getOrderById,
  markOrderPicked,
  markOrderOutForDelivery,
  markOrderDelivered,
  type Order,
} from "../services/orderService";
import { DeliveryMapView } from "../components/DeliveryMapView";
import { useTheme } from "../theme/ThemeContext";
import { makeAccessibleButton, a11yLabels } from "../theme/accessibility";

type Props = {
  orderId: string;
  token: string;
  onBack: () => void;
  onNavigateToDelivery?: (params: {
    lat: number;
    lng: number;
    address: string;
    orderId: string;
  }) => void;
};

export const RiderOrderDetailScreen: React.FC<Props> = ({
  orderId,
  token,
  onBack,
  onNavigateToDelivery,
}) => {
  const { colors } = useTheme();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [showMap, setShowMap] = useState(false);

  const fetchOrder = async () => {
    try {
      const orderData = await getOrderById(orderId, token);
      setOrder(orderData);
    } catch (error) {
      console.error("Failed to fetch order:", error);
      Alert.alert("Error", "Failed to load order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [orderId, token]);

  const handlePick = async () => {
    setActionLoading("pick");
    try {
      const updatedOrder = await markOrderPicked(orderId, token);
      setOrder(updatedOrder);
      Alert.alert("Success", "Order marked as picked");
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Failed to update order");
    } finally {
      setActionLoading(null);
    }
  };

  const handleOutForDelivery = async () => {
    setActionLoading("out");
    try {
      const updatedOrder = await markOrderOutForDelivery(orderId, token);
      setOrder(updatedOrder);
      Alert.alert("Success", "Order marked as out for delivery");
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Failed to update order");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeliver = async () => {
    if (!otp.trim()) {
      Alert.alert("OTP Required", "Please enter the delivery OTP");
      return;
    }

    setActionLoading("deliver");
    try {
      const updatedOrder = await markOrderDelivered(orderId, token, {
        type: "otp",
        value: otp,
      });
      setOrder(updatedOrder);
      Alert.alert("Success", "Order marked as delivered!", [
        { text: "OK", onPress: onBack },
      ]);
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Failed to deliver order");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background.tertiary }]}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>Loading order details...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background.tertiary }]}>
        <Text style={[styles.errorText, { color: colors.error[500] }]}>Order not found</Text>
        <Pressable style={styles.backButton} onPress={onBack}>
          <Text style={[styles.backButtonText, { color: colors.info[600] }]}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const canPick = order.status === "assigned";
  const canOutForDelivery = order.status === "picked";
  const canDeliver = order.status === "out_for_delivery";

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.tertiary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: colors.info[600] }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.orderNumber, { color: colors.text.primary }]}>{order.orderNumber}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Delivery Address</Text>
        <Text style={[styles.addressText, { color: colors.text.secondary }]}>{order.delivery.address.addressLine1}</Text>
        {order.delivery.address.addressLine2 && (
          <Text style={[styles.addressText, { color: colors.text.secondary }]}>{order.delivery.address.addressLine2}</Text>
        )}
        <Text style={[styles.addressText, { color: colors.text.secondary }]}>
          {order.delivery.address.city}, {order.delivery.address.state} -{" "}
          {order.delivery.address.pincode}
        </Text>
        {order.delivery.address.landmark && (
          <Text style={[styles.landmarkText, { color: colors.text.tertiary }]}>Landmark: {order.delivery.address.landmark}</Text>
        )}
        {order.delivery.instructions && (
          <View style={[styles.instructionsBox, { backgroundColor: colors.surface.muted }]}>
            <Text style={[styles.instructionsLabel, { color: colors.text.secondary }]}>Delivery Instructions:</Text>
            <Text style={[styles.instructionsText, { color: colors.text.primary }]}>{order.delivery.instructions}</Text>
          </View>
        )}
        
        {/* Navigation button */}
        {order.delivery.address.coordinates && (
          <Pressable
            style={[styles.navigateButton, { backgroundColor: colors.info[600] }]}
            onPress={() => {
              const coords = order.delivery.address.coordinates;
              if (onNavigateToDelivery) {
                onNavigateToDelivery({
                  lat: coords.lat,
                  lng: coords.lng,
                  address: `${order.delivery.address.addressLine1}, ${order.delivery.address.city}`,
                  orderId: order._id,
                });
                return;
              }
              setShowMap(true);
            }}
            {...makeAccessibleButton(
              a11yLabels.startNavigation,
              "Double tap to start navigation to the delivery address"
            )}
          >
            <Text style={[styles.navigateButtonText, { color: colors.text.inverse }]}>🗺️ Open Map Navigation</Text>
          </Pressable>
        )}
      </View>

      {/* Map Modal */}
      {showMap && order.delivery.address.coordinates && (
        <Modal
          visible={showMap}
          animationType="slide"
          onRequestClose={() => setShowMap(false)}
        >
          <View style={styles.mapContainer}>
            <View style={[styles.mapHeader, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
              <Pressable onPress={() => setShowMap(false)}>
                <Text style={[styles.mapCloseText, { color: colors.error[500] }]}>✕ Close</Text>
              </Pressable>
              <Text style={[styles.mapTitle, { color: colors.text.primary }]}>Navigate to Delivery</Text>
              <View style={{ width: 50 }} />
            </View>
            <DeliveryMapView
              destination={{
                lat: order.delivery.address.coordinates.lat,
                lng: order.delivery.address.coordinates.lng,
                address: `${order.delivery.address.addressLine1}, ${order.delivery.address.city}`,
              }}
            />
          </View>
        </Modal>
      )}

      <View style={[styles.card, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Order Items</Text>
        {order.items.map((item, index) => (
          <View key={index} style={styles.orderItem}>
            <Text style={[styles.itemName, { color: colors.text.primary }]}>{item.productName}</Text>
            <Text style={[styles.itemDetails, { color: colors.text.secondary }]}>
              {item.quantity} {item.unit} × ₹{item.pricePerUnit} = ₹{item.totalPrice}
            </Text>
          </View>
        ))}
        <View style={styles.priceRow}>
          <Text style={[styles.priceLabel, { color: colors.text.primary }]}>Total: ₹{order.pricing.total}</Text>
        </View>
        {order.payment.method === "cod" && (
          <View style={[styles.codBox, { backgroundColor: colors.warning[100] }]}>
            <Text style={[styles.codLabel, { color: colors.warning[800] }]}>Payment: Cash on Delivery</Text>
            <Text style={[styles.codAmount, { color: colors.warning[800] }]}>Collect ₹{order.pricing.total}</Text>
          </View>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Order Actions</Text>
        {canPick && (
          <Pressable
            style={[styles.actionButton, { backgroundColor: colors.warning[500] }]}
            onPress={handlePick}
            disabled={actionLoading !== null}
            {...makeAccessibleButton(
              a11yLabels.markPicked,
              "Double tap to mark this order as picked up"
            )}
            accessibilityState={{ disabled: actionLoading !== null, busy: actionLoading === "pick" }}
          >
            {actionLoading === "pick" ? (
              <ActivityIndicator color={colors.text.inverse} />
            ) : (
              <Text style={[styles.actionButtonText, { color: colors.text.inverse }]}>Mark as Picked</Text>
            )}
          </Pressable>
        )}

        {canOutForDelivery && (
          <Pressable
            style={[styles.actionButton, { backgroundColor: colors.info[600] }]}
            onPress={handleOutForDelivery}
            disabled={actionLoading !== null}
            {...makeAccessibleButton(
              "Mark as out for delivery",
              "Double tap to mark this order as out for delivery"
            )}
            accessibilityState={{ disabled: actionLoading !== null, busy: actionLoading === "out" }}
          >
            {actionLoading === "out" ? (
              <ActivityIndicator color={colors.text.inverse} />
            ) : (
              <Text style={[styles.actionButtonText, { color: colors.text.inverse }]}>Out for Delivery</Text>
            )}
          </Pressable>
        )}

        {canDeliver && (
          <View>
            <TextInput
              style={[
                styles.otpInput,
                {
                  backgroundColor: colors.background.secondary,
                  borderColor: colors.border.light,
                  color: colors.text.primary,
                },
              ]}
              placeholder="Enter Delivery OTP"
              placeholderTextColor={colors.text.tertiary}
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={6}
              {...makeAccessibleInput(
                "Delivery OTP",
                "Enter the 6-digit OTP provided by the customer to complete delivery",
                true
              )}
            />
            <Pressable
              style={[styles.actionButton, { backgroundColor: colors.primary[600] }]}
              onPress={handleDeliver}
              disabled={actionLoading !== null}
              {...makeAccessibleButton(
                a11yLabels.markDelivered,
                "Double tap to mark this order as delivered after entering OTP"
              )}
              accessibilityState={{ disabled: actionLoading !== null, busy: actionLoading === "deliver" }}
            >
              {actionLoading === "deliver" ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.actionButtonText, { color: colors.text.inverse }]}>Mark as Delivered</Text>
              )}
            </Pressable>
          </View>
        )}

        {order.status === "delivered" && (
          <View style={[styles.completedBox, { backgroundColor: colors.success[100] }]}>
            <Text style={[styles.completedText, { color: colors.success[700] }]}>✓ Order Delivered</Text>
            <Text style={[styles.completedTime, { color: colors.text.secondary }]}>
              {order.riderAssignment?.deliveredAt
                ? new Date(order.riderAssignment.deliveredAt).toLocaleString()
                : ""}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Timeline</Text>
        {order.timeline.map((event, index) => (
          <View key={index} style={styles.timelineItem}>
            <Text style={[styles.timelineStatus, { color: colors.text.primary }]}>{event.status}</Text>
            <Text style={[styles.timelineTime, { color: colors.text.secondary }]}>
              {new Date(event.timestamp).toLocaleString()}
            </Text>
            {event.note && (
              <Text style={[styles.timelineNote, { color: colors.text.tertiary }]}>{event.note}</Text>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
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
  errorText: {
    fontSize: 16,
    marginBottom: 16,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    marginBottom: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  orderNumber: {
    fontSize: 20,
    fontWeight: "700",
  },
  card: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  addressText: {
    fontSize: 14,
    marginBottom: 4,
  },
  landmarkText: {
    fontSize: 14,
    marginTop: 8,
    fontStyle: "italic",
  },
  instructionsBox: {
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  instructionsLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 14,
  },
  orderItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 14,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  priceLabel: {
    fontSize: 18,
    fontWeight: "700",
  },
  codBox: {
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  codLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  codAmount: {
    fontSize: 18,
    fontWeight: "700",
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  actionButtonText: {
    fontWeight: "600",
    fontSize: 16,
  },
  otpInput: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  completedBox: {
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  completedText: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  completedTime: {
    fontSize: 12,
  },
  timelineItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  timelineTime: {
    fontSize: 12,
  },
  timelineNote: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: "italic",
  },
  navigateButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
    alignItems: "center",
  },
  navigateButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  mapContainer: {
    flex: 1,
  },
  mapHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
  },
  mapCloseText: {
    fontSize: 18,
    fontWeight: "600",
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
});

