import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Order } from '../../services/orderService';
import { useTheme } from '../../theme/ThemeContext';
import { ScaleButton } from '../animations/ScaleButton';
import { callService } from '../../services/callService';

interface SwipeableOrderCardProps {
  order: Order;
  onPress: () => void;
  onNavigate: () => void;
}

export const SwipeableOrderCard: React.FC<SwipeableOrderCardProps> = ({
  order,
  onPress,
  onNavigate,
}) => {
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const renderRightActions = () => (
    <View style={styles.swipeActions}>
      <ScaleButton
        style={[styles.swipeButton, { backgroundColor: colors.info[600] }]}
        onPress={() => callService.callCustomer(order._id, order.customerPhoneNumber)}
      >
        <Text style={styles.swipeIcon}>📞</Text>
        <Text style={styles.swipeText}>Call</Text>
      </ScaleButton>

      <ScaleButton
        style={[styles.swipeButton, { backgroundColor: colors.primary[600] }]}
        onPress={onNavigate}
      >
        <Text style={styles.swipeIcon}>🗺️</Text>
        <Text style={styles.swipeText}>Navigate</Text>
      </ScaleButton>
    </View>
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const statusColors: Record<string, string> = {
    assigned: colors.info[600],
    picked: colors.warning[600],
    out_for_delivery: colors.primary[600],
    delivered: colors.success[600],
  };

  return (
    <Swipeable
      renderRightActions={renderRightActions}
      overshootRight={false}
    >
      <ScaleButton onPress={onPress}>
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.background.primary },
            animatedStyle,
          ]}
        >
          <View style={styles.header}>
            <View>
              <Text style={[styles.orderNumber, { color: colors.text.primary }]}>
                #{order.orderNumber}
              </Text>
              <Text style={[styles.time, { color: colors.text.tertiary }]}>
                {new Date(order.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusColors[order.status] + '20' },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusColors[order.status] },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: statusColors[order.status] },
                ]}
              >
                {order.status.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={[styles.address, { color: colors.text.primary }]} numberOfLines={2}>
            📍 {order.delivery.address.addressLine1}, {order.delivery.address.city}
          </Text>

          <View style={styles.footer}>
            <View style={styles.itemsContainer}>
              <Text style={[styles.items, { color: colors.text.secondary }]}>
                {order.items.length} item{order.items.length !== 1 ? 's' : ''}
              </Text>
              {order.payment.method === 'cod' && (
                <View style={[styles.codBadge, { backgroundColor: colors.warning[100] }]}>
                  <Text style={[styles.codText, { color: colors.warning[800] }]}>
                    💵 COD
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.amount, { color: colors.primary[600] }]}>
              ₹{order.pricing.total}
            </Text>
          </View>
        </Animated.View>
      </ScaleButton>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  time: {
    fontSize: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  address: {
    fontSize: 15,
    marginBottom: 12,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  items: {
    fontSize: 14,
  },
  codBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  codText: {
    fontSize: 11,
    fontWeight: '600',
  },
  amount: {
    fontSize: 20,
    fontWeight: '700',
  },
  swipeActions: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  swipeButton: {
    width: 80,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    gap: 4,
  },
  swipeIcon: {
    fontSize: 24,
  },
  swipeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

