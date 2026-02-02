/**
 * History Screen Component
 * Order history screen showing past deliveries with date selector and stats
 * Matches Figma design exactly
 */

import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CalendarModal from '../components/CalendarModal';
import OrderCard, { Order } from '../components/OrderCard';
import Text from '../components/common/Text';
import BackIconSmall from '../components/icons/BackIconSmall';
import CalendarIcon from '../components/icons/CalendarIcon';
import ChevronLeftIcon from '../components/icons/ChevronLeftIcon';
import ChevronRightIcon from '../components/icons/ChevronRightIcon';
import BottomTabBar from '../components/layout/BottomTabBar';
import historyStyles from '../styles/historyStyles';
import { scale, verticalScale } from '../utils/responsive';

// Dummy order history data
const DUMMY_ORDERS: Order[] = [
  {
    id: 'ORD240012',
    date: '2025-12-02',
    time: '3:45 PM',
    durationMins: 18,
    storeName: 'Fresh Mart Supermarket',
    area: 'HSR Layout Sector 2',
    distanceKm: 2.3,
    itemsCount: 8,
    payout: 65,
    rating: 4.8,
    status: 'delivered',
  },
  {
    id: 'ORD240011',
    date: '2025-12-02',
    time: '2:15 PM',
    durationMins: 22,
    storeName: 'Green Basket',
    area: 'Koramangala 5th Block',
    distanceKm: 3.1,
    itemsCount: 12,
    payout: 85,
    rating: 5.0,
    status: 'delivered',
  },
  {
    id: 'ORD240010',
    date: '2025-12-02',
    time: '12:30 PM',
    durationMins: 15,
    storeName: 'Organic Hub',
    area: 'Indiranagar',
    distanceKm: 1.8,
    itemsCount: 5,
    payout: 55,
    rating: 4.5,
    status: 'delivered',
  },
  {
    id: 'ORD240009',
    date: '2025-12-02',
    time: '11:00 AM',
    durationMins: 20,
    storeName: 'Daily Needs Store',
    area: 'Whitefield',
    distanceKm: 4.2,
    itemsCount: 15,
    payout: 95,
    rating: 4.9,
    status: 'delivered',
  },
  {
    id: 'ORD240008',
    date: '2025-12-02',
    time: '9:30 AM',
    durationMins: 25,
    storeName: 'Fresh Mart Supermarket',
    area: 'BTM Layout',
    distanceKm: 2.7,
    itemsCount: 10,
    payout: 75,
    rating: 4.7,
    status: 'delivered',
  },
  {
    id: 'ORD240007',
    date: '2025-12-01',
    time: '5:45 PM',
    durationMins: 19,
    storeName: 'Metro Fresh',
    area: 'Jayanagar',
    distanceKm: 3.5,
    itemsCount: 9,
    payout: 70,
    rating: 4.6,
    status: 'delivered',
  },
  {
    id: 'ORD240006',
    date: '2025-12-01',
    time: '3:20 PM',
    durationMins: 17,
    storeName: 'Green Basket',
    area: 'Malleshwaram',
    distanceKm: 2.1,
    itemsCount: 7,
    payout: 60,
    rating: 4.8,
    status: 'delivered',
  },
  {
    id: 'ORD240005',
    date: '2025-12-01',
    time: '1:00 PM',
    durationMins: 23,
    storeName: 'Organic Hub',
    area: 'Rajajinagar',
    distanceKm: 3.8,
    itemsCount: 11,
    payout: 80,
    rating: 4.9,
    status: 'delivered',
  },
  {
    id: 'ORD240004',
    date: '2025-11-30',
    time: '4:30 PM',
    durationMins: 21,
    storeName: 'Daily Needs Store',
    area: 'Electronic City',
    distanceKm: 5.2,
    itemsCount: 14,
    payout: 100,
    rating: 5.0,
    status: 'delivered',
  },
  {
    id: 'ORD240003',
    date: '2025-11-30',
    time: '2:15 PM',
    durationMins: 16,
    storeName: 'Fresh Mart Supermarket',
    area: 'Bannerghatta Road',
    distanceKm: 2.9,
    itemsCount: 6,
    payout: 58,
    rating: 4.5,
    status: 'delivered',
  },
  {
    id: 'ORD240002',
    date: '2025-11-29',
    time: '6:00 PM',
    durationMins: 24,
    storeName: 'Metro Fresh',
    area: 'Sarjapur Road',
    distanceKm: 4.5,
    itemsCount: 13,
    payout: 90,
    rating: 4.8,
    status: 'delivered',
  },
  {
    id: 'ORD240001',
    date: '2025-11-29',
    time: '10:45 AM',
    durationMins: 18,
    storeName: 'Green Basket',
    area: 'Yelahanka',
    distanceKm: 3.3,
    itemsCount: 9,
    payout: 72,
    rating: 4.7,
    status: 'delivered',
  },
];

export default function HistoryScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendarModal, setShowCalendarModal] = useState(false);

  // Filter orders by selected date
  const filteredOrders = useMemo(() => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    return DUMMY_ORDERS.filter(order => order.date === dateStr);
  }, [selectedDate]);

  // Calculate stats for selected date
  const stats = useMemo(() => {
    const deliveredOrders = filteredOrders.filter(o => o.status === 'delivered');
    const totalOrders = deliveredOrders.length;
    const totalEarnings = deliveredOrders.reduce((sum, o) => sum + o.payout, 0);
    const ratingsCount = deliveredOrders.filter(o => o.rating).length;
    const avgRating = ratingsCount > 0
      ? (deliveredOrders.reduce((sum, o) => sum + (o.rating || 0), 0) / ratingsCount).toFixed(1)
      : '0.0';

    return {
      totalOrders,
      totalEarnings,
      avgRating,
    };
  }, [filteredOrders]);

  // Format date for display
  const formatDate = useCallback((date: Date): string => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday = date.toDateString() === today.toDateString();
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) {
      return 'Today, ' + formatDateShort(date);
    } else if (isYesterday) {
      return 'Yesterday, ' + formatDateShort(date);
    } else {
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return dayNames[date.getDay()] + ', ' + formatDateShort(date);
    }
  }, []);

  const formatDateShort = (date: Date): string => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
  };

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handlePrevDay = useCallback(() => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  }, [selectedDate]);

  const handleNextDay = useCallback(() => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  }, [selectedDate]);

  const handleDatePress = useCallback(() => {
    setShowCalendarModal(true);
  }, []);

  const handleDateSelect = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  const handleOrderPress = useCallback((order: Order) => {
    console.log('Order pressed:', order.id);
    // TODO: Navigate to order details screen
  }, []);

  const renderOrder = useCallback(({ item }: { item: Order }) => (
    <OrderCard order={item} onPress={() => handleOrderPress(item)} />
  ), [handleOrderPress]);

  const renderEmptyList = useCallback(() => (
    <View style={{ paddingVertical: scale(40), alignItems: 'center' }}>
      <Text variant="body" color="#6A7282">
        No orders found for this date
      </Text>
    </View>
  ), []);

  const renderSeparator = useCallback(() => (
    <View style={{ height: verticalScale(14) }} />
  ), []);

  return (
    <SafeAreaView style={historyStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={historyStyles.header}>
        <View style={historyStyles.headerTop}>
          <TouchableOpacity
            style={historyStyles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <BackIconSmall size={scale(28)} color="#101828" />
          </TouchableOpacity>
          <Text variant="h2" color="#101828" style={historyStyles.headerTitle}>
            Order History
          </Text>
        </View>

        {/* Date Selector */}
        <View style={historyStyles.dateSelector}>
          <TouchableOpacity
            style={historyStyles.dateArrowButton}
            onPress={handlePrevDay}
            activeOpacity={0.7}
          >
            <ChevronLeftIcon size={scale(18)} color="#6A7282" />
          </TouchableOpacity>

          <TouchableOpacity
            style={historyStyles.dateCenter}
            onPress={handleDatePress}
            activeOpacity={0.7}
          >
            <CalendarIcon size={scale(14)} color="#32C96A" />
            <Text variant="body" color="#101828" style={historyStyles.dateCenterText}>
              {formatDate(selectedDate)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={historyStyles.dateArrowButton}
            onPress={handleNextDay}
            activeOpacity={0.7}
          >
            <ChevronRightIcon size={scale(18)} color="#6A7282" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Row */}
      <View style={historyStyles.statsRow}>
        <View style={historyStyles.statCard}>
          <Text variant="h3" color="#32C96A" style={historyStyles.statValue}>
            {stats.totalOrders}
          </Text>
          <Text variant="caption" color="#6A7282" style={historyStyles.statLabel}>
            Orders
          </Text>
        </View>
        <View style={historyStyles.statCard}>
          <Text variant="h3" color="#32C96A" style={historyStyles.statValue}>
            ₹{stats.totalEarnings}
          </Text>
          <Text variant="caption" color="#6A7282" style={historyStyles.statLabel}>
            Earned
          </Text>
        </View>
        <View style={historyStyles.statCard}>
          <Text variant="h3" color="#32C96A" style={historyStyles.statValue}>
            {stats.avgRating}
          </Text>
          <Text variant="caption" color="#6A7282" style={historyStyles.statLabel}>
            Avg Rating
          </Text>
        </View>
      </View>

      {/* Order List */}
      <FlatList
        data={filteredOrders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={historyStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyList}
        ItemSeparatorComponent={renderSeparator}
      />

      {/* Bottom Tab Bar */}
      <BottomTabBar />

      {/* Calendar Modal */}
      <CalendarModal
        visible={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        onSelectDate={handleDateSelect}
        initialDate={selectedDate}
      />
    </SafeAreaView>
  );
}
