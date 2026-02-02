/**
 * Home Screen Component
 * Rider dashboard home screen matching Figma design exactly
 * 
 * @component
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Switch,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import AvailableOrdersSection from '../components/features/AvailableOrdersSection';
import { Order } from '../components/features/OrderCard';
import ArrowRightIcon from '../components/icons/ArrowRightIcon';
import CalendarIcon from '../components/icons/CalendarIcon';
import ClockIcon from '../components/icons/ClockIcon';
import EarningsStatIcon from '../components/icons/EarningsStatIcon';
import EditIcon from '../components/icons/EditIcon';
import HoursStatIcon from '../components/icons/HoursStatIcon';
import OrdersStatIcon from '../components/icons/OrdersStatIcon';
import SlotsStatIcon from '../components/icons/SlotsStatIcon';
import BottomTabBar from '../components/layout/BottomTabBar';
import { Theme } from '../constants/Theme';
import { useUser } from '../contexts';
import { scale, verticalScale, wp } from '../utils/responsive';

interface StatCardProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  iconBgColor: string;
}

function StatCard({ icon, value, label, iconBgColor }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIconContainer}>
        {icon}
      </View>
      <Text variant="h3" color={Theme.colors.textDark} style={styles.statValue}>
        {value}
      </Text>
      <Text variant="caption" color={Theme.colors.textLight} style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

// Mock available orders data
const mockOrders: Order[] = [
  {
    id: '1',
    orderId: 'ORD-9924',
    estimatedPayout: 110,
    pickupLocation: 'Koramangala Hub',
    pickupBay: 'Dispatch Bay 2',
    deliveryLocation: 'BTM Layout Stage 1',
    distance: '3.1 km',
    time: '22 min',
    items: 7,
    isPriority: true,
  },
  {
    id: '2',
    orderId: 'ORD-9928',
    estimatedPayout: 65,
    pickupLocation: 'Koramangala Hub',
    pickupBay: 'Dispatch Bay 1',
    deliveryLocation: 'Ejipura Main Road',
    distance: '3.1 km',
    time: '22 min',
    items: 7,
    isPriority: false,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { userData } = useUser();
  const [isOnline, setIsOnline] = useState(false); // Start offline by default
  
  // Get first name from full name, or use default
  const riderName = userData.name ? userData.name.split(' ')[0] : 'Rider';
  const timeSlot = '12:00 PM - 04:00 PM';

  // Floating cash tracking
  const [floatingCash, setFloatingCash] = useState(450); // Current cash in hand
  const CASH_LIMIT = 2000; // Maximum allowed floating cash
  const isCashLimitExceeded = floatingCash >= CASH_LIMIT;

  // Show orders only when online AND cash limit not exceeded
  const showAvailableOrders = isOnline && !isCashLimitExceeded;

  // Progress calculation for Daily Incentive
  const progress = 8 / 12; // 8 out of 12 orders completed
  const progressPercentage = progress * 100;

  const handleOrderAccept = (orderId: string) => {
    console.log('Order accepted:', orderId);
    try {
      // Find the order to pass full order data
      const acceptedOrder = mockOrders.find((order) => order.orderId === orderId);
      
      if (acceptedOrder) {
        // Navigate to accepted order screen with order data
        // Using push instead of replace to allow back navigation if needed
        router.push({
          pathname: '/accepted-order',
          params: { 
            orderId: acceptedOrder.orderId,
            // Pass additional order data as params
            estimatedPayout: acceptedOrder.estimatedPayout.toString(),
            pickupLocation: acceptedOrder.pickupLocation,
            pickupBay: acceptedOrder.pickupBay || '',
            deliveryLocation: acceptedOrder.deliveryLocation,
            distance: acceptedOrder.distance,
            time: acceptedOrder.time,
            items: acceptedOrder.items.toString(),
          },
        });
      } else {
        // Fallback: navigate with just orderId
        console.warn('Order not found in mockOrders, navigating with orderId only');
        router.push({
          pathname: '/accepted-order',
          params: { orderId },
        });
      }
    } catch (error) {
      console.error('Error navigating to accepted order screen:', error);
      // Fallback navigation attempt
      try {
        router.push('/accepted-order');
      } catch (fallbackError) {
        console.error('Fallback navigation also failed:', fallbackError);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Section */}
        <View style={styles.topSection}>
          <View style={styles.welcomeSection}>
            <Text variant="caption" color={Theme.colors.textGrey} style={styles.welcomeText}>
              Welcome back,
            </Text>
            <Text variant="h2" color={Theme.colors.textDark} style={styles.riderName}>
              {riderName}
            </Text>
            
            {/* Time Slot Chip */}
            <View style={styles.timeSlotChip}>
              <ClockIcon size={scale(10.5)} color={Theme.colors.primaryMedium} />
              <Text variant="caption" color="#364153" style={styles.timeSlotText}>
                {timeSlot}
              </Text>
              <TouchableOpacity 
                style={styles.editButton} 
                onPress={() => router.push('/slot-change')}
                activeOpacity={0.7}
              >
                <EditIcon size={scale(17.5)} color={Theme.colors.textLight} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Online/Offline Toggle */}
          <View style={styles.onlineToggleContainer}>
            <View style={styles.switchWrapper}>
              <Switch
                value={isOnline}
                onValueChange={setIsOnline}
                trackColor={{ false: Theme.colors.gray200, true: Theme.colors.primaryMedium }}
                thumbColor={Theme.colors.white}
                ios_backgroundColor={Theme.colors.gray200}
                style={styles.switch}
                accessibilityLabel="Toggle online status"
                accessibilityHint={isOnline ? "Currently online, tap to go offline" : "Currently offline, tap to go online"}
                accessibilityRole="switch"
              />
            </View>
            <Text 
              variant="caption" 
              color={isOnline ? Theme.colors.primaryMedium : Theme.colors.textLight} 
              style={styles.onlineText}
            >
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
        </View>

        {/* Today's Performance Section */}
        <View style={styles.performanceSection}>
          <View style={styles.sectionHeader}>
            <Text variant="body" color={Theme.colors.textDark} style={styles.sectionTitle}>
              Today's Performance
            </Text>
            <TouchableOpacity 
              onPress={() => router.push('/earnings')}
              activeOpacity={0.7}
            >
              <Text variant="caption" color={Theme.colors.primaryMedium} style={styles.viewDetailsText}>
                View Details
              </Text>
            </TouchableOpacity>
          </View>

          {/* Stat Cards Grid */}
          <View style={styles.statCardsGrid}>
            <StatCard
              icon={<EarningsStatIcon size={scale(28)} />}
              value="₹850"
              label="Today's Earnings"
              iconBgColor="rgba(50, 201, 106, 0.1)"
            />
            <StatCard
              icon={<OrdersStatIcon size={scale(28)} />}
              value="12"
              label="Total Orders"
              iconBgColor="#EFF6FF"
            />
            <StatCard
              icon={<HoursStatIcon size={scale(28)} />}
              value="4h 30m"
              label="Online Hours"
              iconBgColor="#FAF5FF"
            />
            <StatCard
              icon={<SlotsStatIcon size={scale(28)} />}
              value="2/10"
              label="Slots Completed"
              iconBgColor="#FFF7ED"
            />
          </View>
        </View>

        {/* Daily Incentive Card */}
        <View style={styles.incentiveCard}>
          <LinearGradient
            colors={['#4F39F6', '#9810FA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.incentiveGradient}
          >
            <View style={styles.incentiveContent}>
              <View style={styles.incentiveHeader}>
                <View style={styles.incentiveHeaderLeft}>
                  <Text variant="caption" color="#E0E7FF" style={styles.incentiveTitle}>
                    DAILY INCENTIVE
                  </Text>
                  <Text variant="h3" color={Theme.colors.white} style={styles.incentiveAmount}>
                    Earn ₹200 Bonus
                  </Text>
                </View>
                <View style={styles.earnedPill}>
                  <Text variant="caption" color={Theme.colors.white} style={styles.earnedText}>
                    ₹50 earned
                  </Text>
                </View>
              </View>

              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text variant="caption" color="#E0E7FF" style={styles.progressLabel}>
                    Progress
                  </Text>
                  <Text variant="caption" color="#E0E7FF" style={styles.progressCount}>
                    8/12 Orders
                  </Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={[styles.progressBarFill, { width: `${progressPercentage}%` }]} />
                </View>
                <Text variant="caption" color="#C6D2FF" style={styles.progressSubtext}>
                  Complete 4 more orders to unlock bonus!
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Available Orders Section - Show only when online and cash limit not exceeded */}
        {showAvailableOrders ? (
          <AvailableOrdersSection
            orders={mockOrders}
            onOrderAccept={handleOrderAccept}
          />
        ) : (
          <View style={styles.ordersBlockedCard}>
            {!isOnline ? (
              <>
                <Text variant="body" color="#364153" style={styles.blockedTitle}>
                  You're Currently Offline
                </Text>
                <Text variant="caption" color="#6A7282" style={styles.blockedMessage}>
                  Turn on the toggle above to start receiving orders
                </Text>
              </>
            ) : isCashLimitExceeded ? (
              <>
                <Text variant="body" color="#364153" style={styles.blockedTitle}>
                  Cash Limit Exceeded
                </Text>
                <Text variant="caption" color="#6A7282" style={styles.blockedMessage}>
                  You have ₹{floatingCash} in floating cash. Please deposit to continue receiving orders (Limit: ₹{CASH_LIMIT})
                </Text>
                <TouchableOpacity
                  style={styles.depositNowButton}
                  onPress={() => router.push('/deposit-cash')}
                  activeOpacity={0.8}
                >
                  <Text variant="bodySm" style={styles.depositNowButtonText}>
                    Deposit Cash Now
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        )}

        {/* Book More Slots Card */}
        <TouchableOpacity
          style={styles.bookSlotsCard}
          activeOpacity={0.7}
          onPress={() => router.push('/slot-change')}
        >
          <View style={styles.bookSlotsContent}>
            <View style={styles.bookSlotsIconContainer}>
              <CalendarIcon size={scale(21)} color="#4A5565" />
            </View>
            <View style={styles.bookSlotsText}>
              <Text variant="bodySm" color={Theme.colors.textDark} style={styles.bookSlotsTitle}>
                Book More Slots
              </Text>
              <Text variant="caption" color={Theme.colors.textGrey} style={styles.bookSlotsSubtitle}>
                Schedule your upcoming shifts
              </Text>
            </View>
          </View>
          <ArrowRightIcon size={scale(17.5)} color={Theme.colors.textLight} />
        </TouchableOpacity>
      </ScrollView>
      
      {/* Bottom Tab Bar */}
      <BottomTabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.backgroundLight,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(100), // Space for bottom tab bar
    gap: verticalScale(21),
  },
  topSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: scale(7),
    paddingRight: scale(7),
  },
  welcomeSection: {
    flex: 1,
    gap: 0,
  },
  welcomeText: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5),
    marginBottom: scale(4),
  },
  riderName: {
    fontSize: scale(21),
    lineHeight: scale(28),
    fontWeight: '700',
    marginBottom: scale(7),
  },
  timeSlotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
    paddingVertical: scale(6),
    paddingHorizontal: scale(12),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: scale(9999),
    alignSelf: 'flex-start',
    ...Theme.shadows.small,
  },
  timeSlotText: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '700',
    color: '#364153',
  },
  editButton: {
    padding: scale(3.5),
  },
  onlineToggleContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: scale(4),
  },
  switchWrapper: {
    transform: [{ scale: 0.94 }], // Scale switch to 48px height (default Switch is ~51px)
  },
  switch: {
    // Switch size controlled by transform scale
  },
  onlineText: {
    fontSize: scale(10),
    lineHeight: scale(10),
    fontWeight: '600',
    textAlign: 'left',
  },
  performanceSection: {
    gap: verticalScale(14),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: scale(15.75),
    lineHeight: scale(23.63),
    fontWeight: '700',
  },
  viewDetailsText: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '400',
  },
  statCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(10.5),
  },
  statCard: {
    // Calculate width: (screen width - left padding - right padding - gap between cards) / 2
    // This ensures exactly 2 columns with responsive card sizing
    width: (wp(100) - scale(16) - scale(16) - scale(10.5)) / 2,
    padding: scale(15),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: scale(8),
    gap: scale(4),
    ...Theme.shadows.small,
  },
  statIconContainer: {
    width: scale(28),
    height: scale(28),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: scale(4),
  },
  statValue: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5),
    fontWeight: '700',
  },
  statLabel: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '400',
  },
  incentiveCard: {
    borderRadius: scale(8),
    overflow: 'hidden',
    ...Theme.shadows.medium,
  },
  incentiveGradient: {
    padding: scale(24),
    paddingHorizontal: scale(16),
  },
  incentiveContent: {
    gap: verticalScale(10.5),
  },
  incentiveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  incentiveHeaderLeft: {
    gap: scale(4),
  },
  incentiveTitle: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '400',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  incentiveAmount: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5),
    fontWeight: '700',
    color: Theme.colors.white,
  },
  earnedPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: scale(8.75),
    paddingVertical: scale(8.5),
    paddingHorizontal: scale(7),
  },
  earnedText: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '700',
    color: Theme.colors.white,
  },
  progressSection: {
    gap: scale(7),
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '400',
    color: '#E0E7FF',
  },
  progressCount: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '400',
    color: '#E0E7FF',
  },
  progressBarContainer: {
    height: scale(7),
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: scale(9999),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Theme.colors.primaryMedium,
    borderRadius: scale(9999),
  },
  progressSubtext: {
    fontSize: scale(10),
    lineHeight: scale(15),
    fontWeight: '400',
    color: '#C6D2FF',
  },
  cashLimitCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FFE2E2',
    borderRadius: scale(14),
    padding: scale(22),
    alignItems: 'center',
    gap: scale(14),
  },
  cashLimitIconContainer: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    backgroundColor: '#FFE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cashLimitTitle: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5),
    fontWeight: '700',
    color: '#82181A',
    textAlign: 'center',
  },
  cashLimitDescription: {
    fontSize: scale(12.25),
    lineHeight: scale(20),
    fontWeight: '400',
    color: '#C10007',
    textAlign: 'center',
  },
  boldText: {
    fontWeight: '700',
  },
  depositButton: {
    width: '100%',
    backgroundColor: '#E7000B',
    borderRadius: scale(12.75),
    // Shadow: 0px 4px 6px -4px rgba(231, 0, 11, 0.2), 0px 10px 15px -3px rgba(231, 0, 11, 0.2)
    shadowColor: '#E7000B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  bookSlotsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: scale(8),
    padding: scale(14),
    ...Theme.shadows.small,
  },
  bookSlotsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(14),
    flex: 1,
  },
  bookSlotsIconContainer: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(12.75),
    backgroundColor: Theme.colors.gray200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookSlotsText: {
    flex: 1,
    gap: 0,
  },
  bookSlotsTitle: {
    fontSize: scale(14),
    lineHeight: scale(21),
    fontWeight: '700',
  },
  bookSlotsSubtitle: {
    fontSize: scale(12),
    lineHeight: scale(14),
    fontWeight: '400',
  },
  // Orders blocked card (offline or cash limit)
  ordersBlockedCard: {
    paddingVertical: verticalScale(24),
    paddingHorizontal: scale(20),
    backgroundColor: '#FFFFFF',
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    gap: verticalScale(12),
    ...Theme.shadows.small,
  },
  blockedTitle: {
    fontSize: scale(15),
    fontWeight: '700',
    lineHeight: scale(22),
    color: '#364153',
    textAlign: 'center',
  },
  blockedMessage: {
    fontSize: scale(12),
    fontWeight: '400',
    lineHeight: scale(18),
    color: '#6A7282',
    textAlign: 'center',
  },
  depositNowButton: {
    marginTop: verticalScale(8),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(20),
    backgroundColor: '#32C96A',
    borderRadius: scale(8),
    shadowColor: '#32C96A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  depositNowButtonText: {
    fontSize: scale(13),
    fontWeight: '700',
    lineHeight: scale(18),
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

