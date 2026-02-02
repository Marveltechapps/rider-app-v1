/**
 * Earnings Today Screen Component
 * Earnings screen showing today's earnings, active incentives, and payout history
 * Matches Figma design exactly
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Image, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CashOutModal from '../components/CashOutModal';
import CashOutSuccessToast from '../components/CashOutSuccessToast';
import EarningsSegmentControl, { EarningsTab } from '../components/EarningsSegmentControl';
import Text from '../components/common/Text';
import CircleInfoIcon from '../components/icons/CircleInfoIcon';
import DownloadIcon from '../components/icons/DownloadIcon';
import RupeeIcon from '../components/icons/RupeeIcon';
import BottomTabBar from '../components/layout/BottomTabBar';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { usePayment } from '../contexts/PaymentContext';
import earningsStyles from '../styles/earningsStyles';
import { scale } from '../utils/responsive';

interface Incentive {
  id: string;
  title: string;
  subtitle: string;
  reward: string;
  completed: number;
  target: number;
  status: 'active' | 'unlocked';
}

interface Payout {
  id: string;
  payoutId: string;
  date: string;
  amount: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

export default function EarningsTodayScreen() {
  const router = useRouter();
  const { paymentMethod } = usePayment();
  const [showCashOutModal, setShowCashOutModal] = useState(false);
  const activeTab: EarningsTab = 'today';
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  
  // Withdrawal limit tracking (max 2 times per day)
  const [withdrawalsToday, setWithdrawalsToday] = useState(1); // Current usage
  const MAX_WITHDRAWALS_PER_DAY = 2;

  // Mock data
  const totalEarnings = '850';
  const ordersCount = '12';
  const onlineTime = '4h 30m';
  const avgOrderValue = '71';

  const activeIncentives: Incentive[] = [
    {
      id: '1',
      title: 'Weekend Warrior',
      subtitle: '40 orders',
      reward: '+₹500',
      completed: 32,
      target: 40,
      status: 'active',
    },
    {
      id: '2',
      title: 'Early Bird Bonus',
      subtitle: '10 orders before 10 AM',
      reward: '+₹200',
      completed: 10,
      target: 10,
      status: 'unlocked',
    },
    {
      id: '3',
      title: 'Peak Hour Champion',
      subtitle: '15 peak hour orders',
      reward: '+₹300',
      completed: 12,
      target: 15,
      status: 'active',
    },
  ];

  const payoutHistory: Payout[] = [
    {
      id: '1',
      payoutId: 'PAY001',
      date: '15 Dec 2024',
      amount: '₹5,420',
      status: 'Completed',
    },
    {
      id: '2',
      payoutId: 'PAY002',
      date: '11 Dec 2024',
      amount: '₹420',
      status: 'Completed',
    },
    {
      id: '3',
      payoutId: 'PAY003',
      date: '1 Dec 2024',
      amount: '₹4,120',
      status: 'Completed',
    },
  ];

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleTabChange = useCallback(
    (tab: EarningsTab) => {
      if (tab === 'thisWeek') {
        router.push('/earnings?tab=week' as any);
      } else if (tab === 'thisMonth') {
        router.push('/earnings?tab=month' as any);
      }
      // If tab is 'today', stay on current screen
    },
    [router],
  );

  const handleCashOut = useCallback(() => {
    // Show modal regardless of limit (modal will show limit reached state)
    setShowCashOutModal(true);
  }, []);

  const handleConfirmCashOut = useCallback(() => {
    if (withdrawalsToday >= MAX_WITHDRAWALS_PER_DAY) {
      Alert.alert(
        'Daily Limit Reached', 
        'You have reached your daily cash out limit of 2 times. The limit resets at midnight.'
      );
      return;
    }
    
    console.log('Cash out confirmed:', totalEarnings);
    // Increment withdrawal count
    setWithdrawalsToday((prev) => prev + 1);
    
    // Close modal first
    setShowCashOutModal(false);
    
    // Show success toast after a small delay
    setTimeout(() => {
      setShowSuccessToast(true);
    }, 300);
    
    // TODO: Implement actual cash out API call
  }, [totalEarnings, withdrawalsToday, MAX_WITHDRAWALS_PER_DAY]);

  const renderIncentive = ({ item }: { item: Incentive }) => {
    const isUnlocked = item.status === 'unlocked';
    const progressPercentage = isUnlocked ? 100 : (item.completed / item.target) * 100;

    return (
      <View
        style={[
          earningsStyles.incentiveCard,
          isUnlocked && earningsStyles.incentiveCardUnlocked,
        ]}
      >
        <View style={earningsStyles.incentiveHeader}>
          <View style={earningsStyles.incentiveLeft}>
            <Text variant="body" color="#101828" style={earningsStyles.incentiveTitle}>
              {item.title}
            </Text>
            <Text variant="bodySm" color="#6A7282" style={earningsStyles.incentiveSubtitle}>
              {item.subtitle}
            </Text>
          </View>
          {isUnlocked ? (
            <View style={earningsStyles.incentiveRewardUnlocked}>
              <Text variant="body" color={Theme.colors.primaryMedium} style={earningsStyles.incentiveReward} numberOfLines={1}>
                {item.reward}
              </Text>
              <Text variant="caption" color={Theme.colors.primaryMedium} style={earningsStyles.incentiveStatus} numberOfLines={1}>
                Unlocked ✓
              </Text>
            </View>
          ) : (
            <Text variant="body" color={Theme.colors.primaryMedium} style={earningsStyles.incentiveReward}>
              {item.reward}
            </Text>
          )}
        </View>

        {/* Progress bar */}
        <View style={earningsStyles.progressBarContainer}>
          <View style={[earningsStyles.progressBarFill, { width: `${progressPercentage}%` }]} />
        </View>

        <Text variant="caption" color="#6B7280" style={earningsStyles.progressText}>
          {item.completed} / {item.target} completed
        </Text>
      </View>
    );
  };

  const renderPayout = ({ item }: { item: Payout }) => (
    <View style={earningsStyles.payoutCard}>
      <View style={earningsStyles.payoutLeft}>
        <View style={earningsStyles.payoutIconContainer}>
          <RupeeIcon size={scale(21)} color={Theme.colors.primaryMedium} />
        </View>
        <View style={earningsStyles.payoutInfo}>
          <Text variant="body" color="#101828" style={earningsStyles.payoutId}>
            {item.payoutId}
          </Text>
          <Text variant="bodySm" color="#6B7280" style={earningsStyles.payoutDate}>
            {item.date}
          </Text>
        </View>
      </View>
      <View style={earningsStyles.payoutRight}>
        <Text variant="body" color="#101828" style={earningsStyles.payoutAmount}>
          {item.amount}
        </Text>
        <Text variant="caption" color={Theme.colors.primaryMedium} style={earningsStyles.payoutStatus}>
          {item.status}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={earningsStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={earningsStyles.header}>
        <Header
          title="Earnings"
          onBack={handleBack}
          showBackButton={true}
          style={{ paddingLeft: 0, paddingRight: 0 }}
        />
        <View style={earningsStyles.tabsContainer}>
          <EarningsSegmentControl activeTab={activeTab} onChangeTab={handleTabChange} />
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={earningsStyles.scrollView}
        contentContainerStyle={earningsStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Total Earnings Card */}
        <LinearGradient
          colors={['rgba(50, 201, 106, 1)', 'rgba(42, 184, 94, 1)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={earningsStyles.earningsCard}
        >
          <Text variant="body" color="#0A0A0A" style={earningsStyles.earningsLabel}>
            Total Earnings
          </Text>
          <Text variant="h1" color="#111111" style={earningsStyles.earningsAmount}>
            ₹{totalEarnings}
          </Text>

          {/* Stats Row */}
          <View style={earningsStyles.statsRow}>
            <View style={earningsStyles.statItem}>
              <Text variant="bodySm" color="#0A0A0A" style={earningsStyles.statLabel}>
                Orders
              </Text>
              <Text variant="body" color="#111111" style={earningsStyles.statValue}>
                {ordersCount}
              </Text>
            </View>
            <View style={earningsStyles.statItem}>
              <Text variant="bodySm" color="#0A0A0A" style={earningsStyles.statLabel}>
                Online Time
              </Text>
              <Text variant="body" color="#111111" style={earningsStyles.statValue}>
                {onlineTime}
              </Text>
            </View>
            <View style={earningsStyles.statItem}>
              <Text variant="bodySm" color="#0A0A0A" style={earningsStyles.statLabel}>
                Avg/Order
              </Text>
              <Text variant="body" color="#111111" style={earningsStyles.statValue}>
                ₹{avgOrderValue}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Active Incentives Section */}
        <View style={earningsStyles.section}>
          <View style={earningsStyles.sectionHeader}>
            <Text variant="h3" color="#101828" style={earningsStyles.sectionTitle}>
              Active Incentives
            </Text>
            <Image
              source={require('../assets/earnings/icon-gift.png')}
              style={earningsStyles.sectionIcon}
              resizeMode="contain"
            />
          </View>
          <View style={earningsStyles.incentivesList}>
            <FlatList
              data={activeIncentives}
              renderItem={renderIncentive}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={earningsStyles.incentiveSeparator} />}
            />
          </View>
        </View>

        {/* Cash Out Button */}
        <TouchableOpacity
          style={earningsStyles.cashOutButton}
          onPress={handleCashOut}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Cash out ${totalEarnings} rupees`}
          accessibilityHint="Opens cash out confirmation dialog"
        >
          <DownloadIcon size={scale(14)} color={Theme.colors.white} />
          <Text variant="body" color={Theme.colors.white} style={earningsStyles.cashOutButtonText}>
            Cash Out ₹{totalEarnings}
          </Text>
        </TouchableOpacity>

        {/* Withdrawal Limit Card */}
        <View style={earningsStyles.withdrawalLimitCard}>
          <View style={earningsStyles.withdrawalLimitContent}>
            <View style={earningsStyles.withdrawalLimitLeft}>
              <View style={earningsStyles.withdrawalLimitIconContainer}>
                <CircleInfoIcon size={scale(18)} color={Theme.colors.primaryMedium} />
              </View>
              <View style={earningsStyles.withdrawalLimitText}>
                <Text variant="bodySm" color="#101828" style={earningsStyles.withdrawalLimitTitle}>
                  You can cash out only 2 times a day
                </Text>
                <Text variant="caption" color="#6A7282" style={earningsStyles.withdrawalLimitSubtitle}>
                  Daily limit resets at midnight
                </Text>
              </View>
            </View>
            <View style={earningsStyles.withdrawalLimitBadge}>
              <Text variant="caption" color={Theme.colors.primaryMedium} style={earningsStyles.withdrawalLimitBadgeText}>
                {withdrawalsToday}/{MAX_WITHDRAWALS_PER_DAY} Used
              </Text>
            </View>
          </View>
        </View>

        {/* Payout History Section */}
        <View style={earningsStyles.section}>
          <Text variant="h3" color="#101828" style={earningsStyles.sectionTitle}>
            Payout History
          </Text>
          <FlatList
            data={payoutHistory}
            renderItem={renderPayout}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={earningsStyles.payoutSeparator} />}
          />
        </View>
      </ScrollView>
      
      {/* Bottom Tab Bar */}
      <BottomTabBar />

      {/* Cash Out Modal */}
      <CashOutModal
        visible={showCashOutModal}
        onClose={() => setShowCashOutModal(false)}
        amount={totalEarnings}
        paymentMethod={paymentMethod.type}
        accountDetails={
          paymentMethod.type === 'bank'
            ? `•••• •••• ${paymentMethod.bankDetails?.accountNumber.slice(-4)}`
            : paymentMethod.upiDetails?.upiId || ''
        }
        onConfirm={handleConfirmCashOut}
        withdrawalsUsed={withdrawalsToday}
        maxWithdrawals={MAX_WITHDRAWALS_PER_DAY}
      />

      {/* Success Toast */}
      <CashOutSuccessToast
        visible={showSuccessToast}
        amount={totalEarnings}
        onHide={() => setShowSuccessToast(false)}
      />
    </SafeAreaView>
  );
}

