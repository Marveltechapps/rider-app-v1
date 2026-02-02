import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { apiClient } from '../../services/apiClient';

interface InstantPayoutScreenProps {
  token: string;
  riderId: string;
  availableBalance: number;
  onSuccess: () => void;
  onBack: () => void;
}

export const InstantPayoutScreen: React.FC<InstantPayoutScreenProps> = ({
  token,
  riderId,
  availableBalance,
  onSuccess,
  onBack,
}) => {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [processing, setProcessing] = useState(false);

  const minAmount = 10000; // ₹100 in paise
  const maxAmount = availableBalance;
  const instantFee = 0.02; // 2% fee
  const amountInPaise = parseInt(amount) * 100 || 0;
  const fee = Math.round(amountInPaise * instantFee);
  const netAmount = amountInPaise - fee;

  const handleInstantPayout = async () => {
    if (amountInPaise < minAmount) {
      Alert.alert('Error', `Minimum amount is ₹${minAmount / 100}`);
      return;
    }

    if (amountInPaise > maxAmount) {
      Alert.alert('Error', `Maximum available is ₹${Math.round(maxAmount / 100)}`);
      return;
    }

    Alert.alert(
      'Confirm Instant Payout',
      `You'll receive ₹${Math.round(netAmount / 100)} (after 2% fee) within 30 minutes. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setProcessing(true);
            try {
              await apiClient.post('/api/payouts/instant', {
                amount: amountInPaise,
                riderId,
              });

              Alert.alert(
                'Success',
                'Your instant payout request has been processed. Amount will be credited within 30 minutes.',
                [{ text: 'OK', onPress: onSuccess }]
              );
            } catch (error) {
              Alert.alert(
                'Error',
                error instanceof Error ? error.message : 'Failed to process instant payout'
              );
            } finally {
              setProcessing(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable onPress={onBack}>
          <Text style={[styles.backButton, { color: colors.primary[600] }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
          Instant Payout
        </Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView>
        <View style={[styles.balanceCard, { backgroundColor: colors.primary[600] }]}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>
            ₹{Math.round(availableBalance / 100)}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
            Enter Amount
          </Text>

          <View style={styles.amountContainer}>
            <Text style={[styles.currencySymbol, { color: colors.text.primary }]}>₹</Text>
            <TextInput
              style={[styles.amountInput, { color: colors.text.primary }]}
              placeholder="0"
              placeholderTextColor={colors.text.tertiary}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              maxLength={6}
            />
          </View>

          <View style={styles.quickAmounts}>
            {[500, 1000, 2000].map((quickAmount) => (
              <Pressable
                key={quickAmount}
                style={[styles.quickButton, { backgroundColor: colors.background.secondary, borderColor: colors.border.light }]}
                onPress={() => setAmount(String(quickAmount))}
              >
                <Text style={[styles.quickText, { color: colors.text.secondary }]}>
                  ₹{quickAmount}
                </Text>
              </Pressable>
            ))}
            <Pressable
              style={[styles.quickButton, { backgroundColor: colors.background.secondary, borderColor: colors.border.light }]}
              onPress={() => setAmount(String(Math.round(maxAmount / 100)))}
            >
              <Text style={[styles.quickText, { color: colors.text.secondary }]}>Max</Text>
            </Pressable>
          </View>
        </View>

        {/* Fee Breakdown */}
        {amountInPaise > 0 && (
          <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
            <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
              Breakdown
            </Text>
            
            <View style={styles.breakdownRow}>
              <Text style={[styles.breakdownLabel, { color: colors.text.secondary }]}>
                Amount:
              </Text>
              <Text style={[styles.breakdownValue, { color: colors.text.primary }]}>
                ₹{Math.round(amountInPaise / 100)}
              </Text>
            </View>

            <View style={styles.breakdownRow}>
              <Text style={[styles.breakdownLabel, { color: colors.text.secondary }]}>
                Instant Fee (2%):
              </Text>
              <Text style={[styles.breakdownValue, { color: colors.error[600] }]}>
                - ₹{Math.round(fee / 100)}
              </Text>
            </View>

            <View style={[styles.breakdownRow, styles.breakdownTotal]}>
              <Text style={[styles.breakdownLabel, { color: colors.text.primary, fontWeight: '700' }]}>
                You'll Receive:
              </Text>
              <Text style={[styles.totalValue, { color: colors.success[600] }]}>
                ₹{Math.round(netAmount / 100)}
              </Text>
            </View>

            <View style={[styles.infoBox, { backgroundColor: colors.info[50] }]}>
              <Text style={[styles.infoText, { color: colors.info[700] }]}>
                💡 Amount will be credited within 30 minutes
              </Text>
            </View>
          </View>
        )}

        {/* Instant Payout Button */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={[
              styles.instantButton,
              { backgroundColor: colors.primary[600] },
              (processing || amountInPaise < minAmount) && { backgroundColor: colors.gray[400] },
            ]}
            onPress={handleInstantPayout}
            disabled={processing || amountInPaise < minAmount}
          >
            {processing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.instantButtonText}>
                ⚡ Get Instant Payout
              </Text>
            )}
          </Pressable>

          <Text style={[styles.hint, { color: colors.text.tertiary }]}>
            Standard payouts (no fee) available in 2-3 business days
          </Text>
        </View>
      </ScrollView>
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
    padding: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  balanceCard: {
    margin: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '700',
    paddingVertical: 16,
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: 8,
  },
  quickButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  quickText: {
    fontSize: 14,
    fontWeight: '600',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  breakdownTotal: {
    borderBottomWidth: 0,
    paddingTop: 16,
  },
  breakdownLabel: {
    fontSize: 16,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  infoBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
  },
  buttonContainer: {
    padding: 16,
  },
  instantButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  instantButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  metricCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
  },
  peakHourItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  peakHourTime: {
    fontSize: 16,
    fontWeight: '600',
  },
  peakHourEarnings: {
    fontSize: 16,
    fontWeight: '700',
  },
});

