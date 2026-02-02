/**
 * Transaction History Screen
 * Displays all payout transactions with filtering and search capabilities
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography, borderRadius } from '../../theme';
import { payoutService, type Payout } from '../../services/payoutService';
import { makeAccessibleButton } from '../../theme/accessibility';

interface TransactionHistoryScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
}

type FilterStatus = 'all' | 'pending' | 'completed' | 'rejected';
type DateRange = 'week' | 'month' | 'quarter' | 'year' | 'custom';

export const TransactionHistoryScreen: React.FC<TransactionHistoryScreenProps> = ({
  token,
  riderId,
  onBack,
}) => {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [dateRange, setDateRange] = useState<DateRange>('month');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, [statusFilter, dateRange]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const allTransactions = await payoutService.getPayouts(token, 100);
      
      // Apply filters
      let filtered = allTransactions;
      
      // Status filter
      if (statusFilter !== 'all') {
        filtered = filtered.filter((t) => t.status === statusFilter);
      }
      
      // Date range filter
      const now = new Date();
      const rangeStart = new Date();
      
      switch (dateRange) {
        case 'week':
          rangeStart.setDate(now.getDate() - 7);
          break;
        case 'month':
          rangeStart.setMonth(now.getMonth() - 1);
          break;
        case 'quarter':
          rangeStart.setMonth(now.getMonth() - 3);
          break;
        case 'year':
          rangeStart.setFullYear(now.getFullYear() - 1);
          break;
        case 'custom':
          // Custom date range would require date picker
          break;
      }
      
      if (dateRange !== 'custom') {
        filtered = filtered.filter((t) => {
          const transactionDate = new Date(t.requestedAt);
          return transactionDate >= rangeStart;
        });
      }
      
      // Sort by date (newest first)
      filtered.sort((a, b) => {
        const dateA = new Date(a.requestedAt).getTime();
        const dateB = new Date(b.requestedAt).getTime();
        return dateB - dateA;
      });
      
      setTransactions(filtered);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
  };

  const getStatusColor = (status: Payout['status']) => {
    switch (status) {
      case 'completed':
        return colors.success[500];
      case 'pending':
      case 'approved':
      case 'processing':
        return colors.warning[500];
      case 'rejected':
        return colors.error[500];
      default:
        return colors.gray[500];
    }
  };

  const formatAmount = (amount: number) => {
    return `₹${Math.round(amount / 100).toLocaleString('en-IN')}`;
  };

  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getTotalAmount = () => {
    return transactions.reduce((sum, t) => sum + t.amount, 0);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          {...makeAccessibleButton('Go back', 'Double tap to go back to earnings screen')}
        >
          <Icon name="chevron-left" size="md" color={colors.primary[600]} />
          <Text style={[styles.backButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>Transaction History</Text>
        <Pressable
          onPress={() => setShowFilters(!showFilters)}
          style={styles.filterButton}
          {...makeAccessibleButton(
            showFilters ? 'Hide filters' : 'Show filters',
            'Double tap to toggle filter options'
          )}
        >
          <Icon name="target" size="md" color={colors.primary[600]} />
        </Pressable>
      </View>

      {/* Filters */}
      {showFilters && (
        <Card style={[styles.filtersCard, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.filterTitle, { color: colors.text.primary }]} allowFontScaling={true}>Status</Text>
          <View style={styles.filterRow}>
            {(['all', 'pending', 'completed', 'rejected'] as FilterStatus[]).map((status) => (
              <Pressable
                key={status}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: statusFilter === status ? colors.primary[600] : colors.background.secondary,
                    borderColor: statusFilter === status ? colors.primary[600] : colors.border.light,
                  },
                ]}
                onPress={() => setStatusFilter(status)}
                {...makeAccessibleButton(
                  `Filter by ${status}`,
                  `Double tap to filter transactions by ${status} status`
                )}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: statusFilter === status ? colors.text.inverse : colors.text.primary },
                  ]}
                  allowFontScaling={true}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.filterTitle, { color: colors.text.primary }]} allowFontScaling={true}>Date Range</Text>
          <View style={styles.filterRow}>
            {(['week', 'month', 'quarter', 'year'] as DateRange[]).map((range) => (
              <Pressable
                key={range}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: dateRange === range ? colors.primary[600] : colors.background.secondary,
                    borderColor: dateRange === range ? colors.primary[600] : colors.border.light,
                  },
                ]}
                onPress={() => setDateRange(range)}
                {...makeAccessibleButton(
                  `Filter by ${range}`,
                  `Double tap to filter transactions by ${range}`
                )}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: dateRange === range ? colors.text.inverse : colors.text.primary },
                  ]}
                  allowFontScaling={true}
                >
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>
      )}

      {/* Summary */}
      <Card style={[styles.summaryCard, { backgroundColor: colors.primary[50] }]}>
        <Text style={[styles.summaryLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Total Transactions</Text>
        <Text style={[styles.summaryValue, { color: colors.primary[600] }]} allowFontScaling={true}>
          {transactions.length}
        </Text>
        <Text style={[styles.summaryLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Total Amount</Text>
        <Text style={[styles.summaryAmount, { color: colors.primary[600] }]} allowFontScaling={true}>
          {formatAmount(getTotalAmount())}
        </Text>
      </Card>

      {/* Transactions List */}
      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]} allowFontScaling={true}>
            Loading transactions...
          </Text>
        </View>
      ) : transactions.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Icon name="wallet" size="xl" color={colors.text.tertiary} />
          <Text style={[styles.emptyText, { color: colors.text.secondary }]} allowFontScaling={true}>
            No transactions found
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.text.tertiary }]} allowFontScaling={true}>
            {statusFilter !== 'all' || dateRange !== 'month'
              ? 'Try adjusting your filters'
              : 'Your transaction history will appear here'}
          </Text>
        </Card>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />
          }
        >
          {transactions.map((transaction) => (
            <Card key={transaction._id} style={[styles.transactionCard, { backgroundColor: colors.background.primary }]}>
              <View style={styles.transactionHeader}>
                <View style={styles.transactionInfo}>
                  <Text style={[styles.transactionNumber, { color: colors.text.primary }]} allowFontScaling={true}>
                    #{transaction.payoutNumber}
                  </Text>
                  <Text style={[styles.transactionDate, { color: colors.text.secondary }]} allowFontScaling={true}>
                    {formatDate(transaction.requestedAt)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(transaction.status) + '20' },
                  ]}
                >
                  <Text
                    style={[styles.statusText, { color: getStatusColor(transaction.status) }]}
                    allowFontScaling={true}
                  >
                    {transaction.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.transactionAmount}>
                <Text style={[styles.amountLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Amount</Text>
                <Text style={[styles.amountValue, { color: colors.text.primary }]} allowFontScaling={true}>
                  {formatAmount(transaction.amount)}
                </Text>
              </View>

              <View style={styles.transactionDetails}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Method</Text>
                  <Text style={[styles.detailValue, { color: colors.text.primary }]} allowFontScaling={true}>
                    {transaction.method === 'bank_transfer' ? 'Bank Transfer' :
                     transaction.method === 'upi' ? 'UPI' : 'Wallet'}
                  </Text>
                </View>
                {transaction.transactionId && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Transaction ID</Text>
                    <Text style={[styles.detailValue, { color: colors.text.primary }]} allowFontScaling={true}>
                      {transaction.transactionId}
                    </Text>
                  </View>
                )}
                {transaction.completedAt && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Completed</Text>
                    <Text style={[styles.detailValue, { color: colors.text.primary }]} allowFontScaling={true}>
                      {formatDate(transaction.completedAt)}
                    </Text>
                  </View>
                )}
              </View>
            </Card>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  backButtonText: {
    ...typography.body,
    fontWeight: '600',
  },
  headerTitle: {
    ...typography.h4,
    flex: 1,
    textAlign: 'center',
  },
  filterButton: {
    padding: spacing.xs,
  },
  filtersCard: {
    margin: spacing.md,
    padding: spacing.md,
  },
  filterTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  filterChipText: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  summaryCard: {
    margin: spacing.md,
    padding: spacing.lg,
    alignItems: 'center',
  },
  summaryLabel: {
    ...typography.bodySmall,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  summaryAmount: {
    ...typography.h2,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
  },
  emptyCard: {
    margin: spacing.md,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.h5,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  transactionCard: {
    padding: spacing.md,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionNumber: {
    ...typography.h6,
    marginBottom: spacing.xs / 2,
  },
  transactionDate: {
    ...typography.bodySmall,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
  },
  transactionAmount: {
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  amountLabel: {
    ...typography.bodySmall,
    marginBottom: spacing.xs / 2,
  },
  amountValue: {
    ...typography.h4,
  },
  transactionDetails: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    ...typography.bodySmall,
  },
  detailValue: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
});

