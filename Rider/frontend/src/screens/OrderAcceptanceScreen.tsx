import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Order } from '../services/orderService';
import { apiClient } from '../services/apiClient';
import { directionsService } from '../services/directionsService';
import { callService } from '../services/callService';
import { useTheme } from '../theme/ThemeContext';
import { makeAccessibleButton, a11yLabels } from '../theme/accessibility';
import { Icon } from '../components/Icon';
import { Card } from '../components/Card';
import { spacing, typography } from '../theme';

interface OrderAcceptanceScreenProps {
  order: Order;
  onAccept: () => void;
  onReject: () => void;
  onTimeout: () => void;
}

// Configurable timeout (can be set via API/config)
const ACCEPTANCE_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_ORDER_TIMEOUT || '30', 10); // seconds

// Calculate estimated earnings based on distance and order value
const calculateEstimatedEarnings = (distanceKm: number, orderValue: number): number => {
  const baseFee = 30; // Base delivery fee
  const perKmRate = 5; // Per kilometer rate
  const valueBasedFee = orderValue * 0.02; // 2% of order value
  const distanceFee = distanceKm * perKmRate;
  
  return Math.round(baseFee + distanceFee + valueBasedFee);
};

export const OrderAcceptanceScreen: React.FC<OrderAcceptanceScreenProps> = ({
  order,
  onAccept,
  onReject,
  onTimeout,
}) => {
  const { colors } = useTheme();
  const [timeLeft, setTimeLeft] = useState(ACCEPTANCE_TIMEOUT);
  const [loading, setLoading] = useState(false);
  const [routeLoading, setRouteLoading] = useState(true);
  const [routeInfo, setRouteInfo] = useState<{
    distance: string;
    duration: string;
    estimatedEarnings: number;
  } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Load route information
  useEffect(() => {
    const loadRouteInfo = async () => {
      if (!order.delivery.address.coordinates) {
        setRouteLoading(false);
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const currentLocation = {
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        };

        const destination = {
          lat: order.delivery.address.coordinates.lat,
          lng: order.delivery.address.coordinates.lng,
        };

        const routes = await directionsService.getDirections(currentLocation, destination, {
          mode: 'driving',
          alternatives: false,
        });

        if (routes.length > 0) {
          const route = routes[0];
          const distanceKm = route.distance / 1000;
          const durationMin = Math.round(route.duration / 60);
          const estimatedEarnings = calculateEstimatedEarnings(distanceKm, order.pricing.total);

          setRouteInfo({
            distance: directionsService.formatDistance(route.distance),
            duration: `${durationMin} min`,
            estimatedEarnings,
          });
        }
      } catch (error) {
        console.error('Failed to load route info:', error);
      } finally {
        setRouteLoading(false);
      }
    };

    loadRouteInfo();
  }, [order]);

  const handleAccept = async () => {
    setLoading(true);
    try {
      await apiClient.post(`/api/orders/${order._id}/accept`);
      onAccept();
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to accept order'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      await apiClient.post(`/api/orders/${order._id}/reject`, {
        reason: 'Not available',
      });
      onReject();
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to reject order'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCallCustomer = async () => {
    if (!order.customerPhoneNumber) {
      Alert.alert('Error', 'Customer phone number not available');
      return;
    }

    try {
      await callService.callCustomer(order._id, order.customerPhoneNumber);
    } catch (error) {
      Alert.alert(
        'Call Failed',
        error instanceof Error ? error.message : 'Unable to call customer'
      );
    }
  };

  const handleViewDetails = () => {
    // This would typically navigate to order detail screen
    // For now, we'll show an alert with order details
    Alert.alert(
      'Order Details',
      `Order #${order.orderNumber}\n\nItems: ${order.items.length}\nValue: ₹${order.pricing.total}\n\n${order.delivery.address.addressLine1}\n${order.delivery.address.city}, ${order.delivery.address.state}`,
      [{ text: 'OK' }]
    );
  };

  const progress = (timeLeft / ACCEPTANCE_TIMEOUT) * 100;
  const progressColor = progress > 33 ? colors.primary[600] : colors.error[500];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text.primary }]} allowFontScaling={true}>🆕 New Order!</Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]} allowFontScaling={true}>Please accept or reject within</Text>
          
          <View style={styles.timerContainer}>
            <Text style={[styles.timerText, { color: colors.primary[600] }]} allowFontScaling={true}>{timeLeft}s</Text>
            <View style={[styles.progressBar, { backgroundColor: colors.border.light }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    backgroundColor: progressColor,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        <Card style={styles.orderInfo}>
          <Text style={[styles.orderNumber, { color: colors.text.primary }]} allowFontScaling={true}>#{order.orderNumber}</Text>
          
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.text.secondary }]} allowFontScaling={true}>Delivery Address:</Text>
            <Text style={[styles.value, { color: colors.text.primary }]} allowFontScaling={true}>
              {order.delivery.address.addressLine1}
            </Text>
            <Text style={[styles.value, { color: colors.text.primary }]} allowFontScaling={true}>
              {order.delivery.address.city}, {order.delivery.address.state}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.text.secondary }]} allowFontScaling={true}>Items:</Text>
            <Text style={[styles.value, { color: colors.text.primary }]} allowFontScaling={true}>
              {order.items.length} item{order.items.length !== 1 ? 's' : ''}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.text.secondary }]} allowFontScaling={true}>Order Value:</Text>
            <Text style={[styles.value, styles.amount, { color: colors.primary[600] }]} allowFontScaling={true}>₹{order.pricing.total}</Text>
          </View>

          {order.payment.method === 'cod' && (
            <View style={[styles.codBadge, { backgroundColor: colors.warning[100] }]}>
              <Text style={[styles.codText, { color: colors.warning[800] }]} allowFontScaling={true}>💵 Cash on Delivery</Text>
            </View>
          )}
        </Card>

        {/* Route Preview */}
        {routeLoading ? (
          <Card style={styles.routeCard}>
            <ActivityIndicator size="small" color={colors.primary[600]} />
            <Text style={[styles.loadingText, { color: colors.text.secondary }]} allowFontScaling={true}>Calculating route...</Text>
          </Card>
        ) : routeInfo ? (
          <Card style={styles.routeCard}>
            <View style={styles.routeHeader}>
              <Icon name="navigation" size="lg" color={colors.primary[600]} />
              <Text style={[styles.routeTitle, { color: colors.text.primary }]} allowFontScaling={true}>Route Preview</Text>
            </View>
            <View style={styles.routeInfo}>
              <View style={styles.routeItem}>
                <Text style={[styles.routeLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Distance</Text>
                <Text style={[styles.routeValue, { color: colors.text.primary }]} allowFontScaling={true}>{routeInfo.distance}</Text>
              </View>
              <View style={styles.routeItem}>
                <Text style={[styles.routeLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Est. Time</Text>
                <Text style={[styles.routeValue, { color: colors.text.primary }]} allowFontScaling={true}>{routeInfo.duration}</Text>
              </View>
            </View>
          </Card>
        ) : null}

        {/* Estimated Earnings */}
        {routeInfo && (
          <Card style={[styles.earningsCard, { backgroundColor: colors.primary[50] }]}>
            <View style={styles.earningsHeader}>
              <Icon name="wallet" size="lg" color={colors.primary[600]} />
              <Text style={[styles.earningsTitle, { color: colors.text.primary }]} allowFontScaling={true}>Estimated Earnings</Text>
            </View>
            <Text style={[styles.earningsAmount, { color: colors.primary[600] }]} allowFontScaling={true}>₹{routeInfo.estimatedEarnings}</Text>
            <Text style={[styles.earningsSubtext, { color: colors.text.secondary }]} allowFontScaling={true}>Based on distance and order value</Text>
          </Card>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          {order.customerPhoneNumber && (
            <Pressable
              style={[styles.quickActionButton, { backgroundColor: colors.background.primary, borderColor: colors.border.light }]}
              onPress={handleCallCustomer}
              {...makeAccessibleButton(
                "Call customer",
                "Double tap to call the customer using masked number"
              )}
            >
              <Icon name="phone" size="md" color={colors.primary[600]} />
              <Text style={[styles.quickActionText, { color: colors.text.primary }]} allowFontScaling={true}>Call Customer</Text>
            </Pressable>
          )}
          <Pressable
            style={[styles.quickActionButton, { backgroundColor: colors.background.primary, borderColor: colors.border.light }]}
            onPress={handleViewDetails}
            {...makeAccessibleButton(
              "View order details",
              "Double tap to view full order details"
            )}
          >
            <Icon name="orders" size="md" color={colors.primary[600]} />
            <Text style={[styles.quickActionText, { color: colors.text.primary }]} allowFontScaling={true}>View Details</Text>
          </Pressable>
        </View>

      </ScrollView>

      {/* Action Buttons - Fixed at bottom */}
      <View style={[styles.actionsContainer, { backgroundColor: colors.background.primary, borderTopColor: colors.border.light }]}>
        <View style={styles.actions}>
          <Pressable
            style={[
              styles.button,
              {
                backgroundColor: colors.primary[600],
                shadowColor: colors.primary[600],
              },
              loading && { opacity: 0.5, shadowOpacity: 0 },
            ]}
            onPress={handleAccept}
            disabled={loading}
            {...makeAccessibleButton(
              a11yLabels.acceptOrder,
              "Double tap to accept this order"
            )}
            accessibilityState={{ disabled: loading }}
          >
            {loading ? (
              <ActivityIndicator color={colors.text.inverse} />
            ) : (
              <>
                <Text style={[styles.buttonIcon, { color: colors.text.inverse }]}>✓</Text>
                <Text style={[styles.buttonText, { color: colors.text.inverse }]} allowFontScaling={true}>Accept Order</Text>
              </>
            )}
          </Pressable>

          <Pressable
            style={[
              styles.button,
              {
                backgroundColor: colors.error[500],
                shadowColor: colors.error[500],
              },
              loading && { opacity: 0.5, shadowOpacity: 0 },
            ]}
            onPress={handleReject}
            disabled={loading}
            {...makeAccessibleButton(
              a11yLabels.rejectOrder,
              "Double tap to reject this order"
            )}
            accessibilityState={{ disabled: loading }}
          >
            <Text style={[styles.buttonIcon, { color: colors.text.inverse }]}>✕</Text>
            <Text style={[styles.buttonText, { color: colors.text.inverse }]} allowFontScaling={true}>Reject</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  timerContainer: {
    alignItems: 'center',
    width: '100%',
  },
  timerText: {
    fontSize: 48,
    fontWeight: '700',
    marginBottom: 16,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  orderInfo: {
    borderRadius: 16,
    padding: 20,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  orderNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  infoRow: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
  },
  amount: {
    fontSize: 20,
    fontWeight: '700',
  },
  codBadge: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  codText: {
    fontSize: 16,
    fontWeight: '600',
  },
  routeCard: {
    marginTop: spacing.md,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  routeTitle: {
    ...typography.h5,
  },
  routeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.sm,
  },
  routeItem: {
    alignItems: 'center',
  },
  routeLabel: {
    ...typography.bodySmall,
    marginBottom: spacing.xs / 2,
  },
  routeValue: {
    ...typography.h6,
  },
  loadingText: {
    ...typography.bodySmall,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  earningsCard: {
    marginTop: spacing.md,
    alignItems: 'center',
    padding: spacing.lg,
  },
  earningsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  earningsTitle: {
    ...typography.h5,
  },
  earningsAmount: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  earningsSubtext: {
    ...typography.bodySmall,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickActionText: {
    ...typography.body,
    fontWeight: '600',
  },
  actionsContainer: {
    padding: spacing.md,
    borderTopWidth: 1,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  actions: {
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonIcon: {
    fontSize: 24,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
  },
});

