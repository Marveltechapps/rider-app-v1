/**
 * Earnings Week Screen Component
 * Earnings screen showing this week's earnings, weekly breakdown chart, active incentives, and payout history
 * Matches Figma design exactly
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, Image, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import EarningsSegmentControl, { EarningsTab } from '../components/EarningsSegmentControl';
import DownloadIcon from '../components/icons/DownloadIcon';
import RupeeIcon from '../components/icons/RupeeIcon';
import BottomTabBar from '../components/layout/BottomTabBar';
import Header from '../components/layout/Header';
import WeekCalendarModal, { WeekRange } from '../components/WeekCalendarModal';
import WeeklyBarChart, { WeeklyBarData } from '../components/WeeklyBarChart';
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

export default function EarningsWeekScreen() {
  const router = useRouter();
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const activeTab: EarningsTab = 'thisWeek';
  const [selectedWeek, setSelectedWeek] = useState<WeekRange | undefined>(undefined);

  // Mock data for current week
  const totalEarnings = '5,420';
  const ordersCount = '12';
  const onlineTime = '4h 30m';
  const avgOrderValue = '71';

  // Weekly breakdown data from Figma: Mon-Sun values
  const weeklyData: WeeklyBarData[] = [
    { dayLabel: 'Mon', value: 720 },
    { dayLabel: 'Tue', value: 890 },
    { dayLabel: 'Wed', value: 650 },
    { dayLabel: 'Thu', value: 810 },
    { dayLabel: 'Fri', value: 920 },
    { dayLabel: 'Sat', value: 1180 },
    { dayLabel: 'Sun', value: 950 },
  ];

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
      if (tab === 'today') {
        router.push('/earnings' as any);
      } else if (tab === 'thisMonth') {
        router.push('/earnings?tab=month' as any);
      }
      // If tab is 'thisWeek', stay on current screen
    },
    [router],
  );

  const handleCalendarPress = useCallback(() => {
    console.log('Calendar icon pressed'); // Debug log
    setShowCalendarModal(true);
  }, []);

  const handleWeekSelect = useCallback((weekRange: WeekRange) => {
    setSelectedWeek(weekRange);
    // TODO: Fetch actual data for the selected week from API
    // For now, using mock data that changes based on selected week
    // When API is connected, fetch data here using weekRange.startDate and weekRange.endDate
    console.log('Selected week:', weekRange);
  }, []);

  // Format week range for display
  const formatWeekRange = React.useMemo((): string => {
    const getWeekRange = (week: WeekRange | undefined): string => {
      if (!week) {
        // Default to current week
        const today = new Date();
        const startOfWeek = new Date(today);
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
        startOfWeek.setDate(diff);
        
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        week = { startDate: startOfWeek, endDate: endOfWeek };
      }
      
      const start = week.startDate;
      const end = week.endDate;
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      if (start.getMonth() === end.getMonth()) {
        return `${start.getDate()} - ${end.getDate()} ${monthNames[start.getMonth()]} ${start.getFullYear()}`;
      } else {
        return `${start.getDate()} ${monthNames[start.getMonth()]} - ${end.getDate()} ${monthNames[end.getMonth()]} ${start.getFullYear()}`;
      }
    };
    
    return getWeekRange(selectedWeek);
  }, [selectedWeek]);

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
          colors={['#32C96A', '#2AB85E']}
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

        {/* Weekly Breakdown Card */}
        <View style={earningsStyles.weeklyBreakdownCard}>
          <View style={earningsStyles.weeklyBreakdownHeader}>
            <View style={earningsStyles.weeklyBreakdownTitleContainer}>
              <Text variant="h3" color="#101828" style={earningsStyles.weeklyBreakdownTitle}>
                Weekly Breakdown
              </Text>
              {formatWeekRange && (
                <Text variant="caption" color="#6A7282" style={earningsStyles.weeklyBreakdownDate}>
                  {formatWeekRange}
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={earningsStyles.calendarIconButton}
              onPress={handleCalendarPress}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} // Increases tap area
            >
              <Image
                source={require('../assets/earnings/icon-calendar.png')}
                style={earningsStyles.sectionIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          <WeeklyBarChart data={weeklyData} maxValue={1180} />
        </View>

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
        <TouchableOpacity style={earningsStyles.cashOutButton} onPress={handleCashOut} activeOpacity={0.8}>
          <DownloadIcon size={scale(14)} color={Theme.colors.white} />
          <Text variant="bodySm" color={Theme.colors.white} style={earningsStyles.cashOutButtonText}>
            Cash Out ₹850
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

      {/* Week Calendar Modal */}
      <WeekCalendarModal
        visible={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        onSelectWeek={handleWeekSelect}
        initialWeek={selectedWeek}
      />
    </SafeAreaView>
  );
}

