/**
 * Earnings Month Screen Component
 * Earnings screen showing this month's earnings, active incentives, and payout history
 * Matches Figma design exactly
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { FlatList, Image, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EarningsSegmentControl, { EarningsTab } from '../components/EarningsSegmentControl';
import Text from '../components/common/Text';
import DownloadIcon from '../components/icons/DownloadIcon';
import RupeeIcon from '../components/icons/RupeeIcon';
import BottomTabBar from '../components/layout/BottomTabBar';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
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

export default function EarningsMonthScreen() {
  const router = useRouter();
  const activeTab: EarningsTab = 'thisMonth';

  // Mock data for current month (December 2024)
  const totalEarnings = '24,850';
  const ordersCount = '156';
  const onlineTime = '92h 15m';
  const avgOrderValue = '159';

  const activeIncentives: Incentive[] = [
    {
      id: '1',
      title: 'Weekend Warrior',
      subtitle: '40 orders',
      reward: '+₹500',
      completed: 40,
      target: 40,
      status: 'unlocked',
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
      completed: 15,
      target: 15,
      status: 'unlocked',
    },
    {
      id: '4',
      title: 'Monthly Marathon',
      subtitle: '150 orders this month',
      reward: '+₹1,500',
      completed: 156,
      target: 150,
      status: 'unlocked',
    },
    {
      id: '5',
      title: 'Perfect Week',
      subtitle: '7 consecutive days',
      reward: '+₹800',
      completed: 5,
      target: 7,
      status: 'active',
    },
  ];

  const payoutHistory: Payout[] = [
    {
      id: '1',
      payoutId: 'PAY015',
      date: '25 Dec 2024',
      amount: '₹6,420',
      status: 'Completed',
    },
    {
      id: '2',
      payoutId: 'PAY014',
      date: '20 Dec 2024',
      amount: '₹5,850',
      status: 'Completed',
    },
    {
      id: '3',
      payoutId: 'PAY013',
      date: '15 Dec 2024',
      amount: '₹5,420',
      status: 'Completed',
    },
    {
      id: '4',
      payoutId: 'PAY012',
      date: '11 Dec 2024',
      amount: '₹4,920',
      status: 'Completed',
    },
    {
      id: '5',
      payoutId: 'PAY011',
      date: '5 Dec 2024',
      amount: '₹3,240',
      status: 'Completed',
    },
    {
      id: '6',
      payoutId: 'PAY010',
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
      if (tab === 'today') {
        router.push('/earnings' as any);
      } else if (tab === 'thisWeek') {
        router.push('/earnings?tab=week' as any);
      }
      // If tab is 'thisMonth', stay on current screen
    },
    [router],
  );


  const handleCashOut = useCallback(() => {
    console.log('Cash out:', totalEarnings);
    // TODO: Implement cash out functionality
  }, [totalEarnings]);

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
        >
          <DownloadIcon size={scale(14)} color={Theme.colors.white} />
          <Text variant="body" color={Theme.colors.white} style={earningsStyles.cashOutButtonText}>
            Cash Out ₹{totalEarnings}
          </Text>
        </TouchableOpacity>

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
    </SafeAreaView>
  );
}

