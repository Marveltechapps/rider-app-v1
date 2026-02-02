import React, { memo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Order } from '../../services/orderService';

interface MemoizedOrderCardProps {
  order: Order;
  onPress: (orderId: string) => void;
}

const statusColors: Record<string, string> = {
  placed: '#6366F1',
  confirmed: '#8B5CF6',
  assigned: '#EC4899',
  picked: '#F59E0B',
  out_for_delivery: '#10B981',
  delivered: '#059669',
  cancelled: '#EF4444',
};

const statusLabels: Record<string, string> = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  assigned: 'Assigned',
  picked: 'Picked',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const MemoizedOrderCard = memo<MemoizedOrderCardProps>(
  ({ order, onPress }) => {
    return (
      <Pressable
        style={styles.card}
        onPress={() => onPress(order._id)}
      >
        <View style={styles.header}>
          <Text style={styles.orderNumber}>{order.orderNumber}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColors[order.status] + '20' },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: statusColors[order.status] },
              ]}
            >
              {statusLabels[order.status]}
            </Text>
          </View>
        </View>

        <Text style={styles.address} numberOfLines={2}>
          {order.delivery.address.addressLine1}, {order.delivery.address.city}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.items}>
            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
          </Text>
          <Text style={styles.amount}>₹{order.pricing.total}</Text>
        </View>

        {order.payment.method === 'cod' && (
          <View style={styles.codBadge}>
            <Text style={styles.codText}>💵 COD</Text>
          </View>
        )}
      </Pressable>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function for better performance
    return (
      prevProps.order._id === nextProps.order._id &&
      prevProps.order.status === nextProps.order.status &&
      prevProps.order.updatedAt === nextProps.order.updatedAt
    );
  }
);

MemoizedOrderCard.displayName = 'MemoizedOrderCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  address: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  items: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  codBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  codText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
});

