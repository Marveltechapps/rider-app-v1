/**
 * Payment Methods Screen
 * Manage payment methods for payouts (bank accounts, UPI, wallets)
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography, borderRadius } from '../../theme';
import { makeAccessibleButton, makeAccessibleInput } from '../../theme/accessibility';
import { apiClient } from '../../services/apiClient';

interface PaymentMethodsScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
}

interface PaymentMethod {
  _id: string;
  type: 'bank_account' | 'upi' | 'wallet';
  isDefault: boolean;
  accountDetails: {
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
    walletId?: string;
    bankName?: string;
    accountHolderName?: string;
  };
  verified: boolean;
  createdAt: string;
}

export const PaymentMethodsScreen: React.FC<PaymentMethodsScreenProps> = ({
  token,
  riderId,
  onBack,
}) => {
  const { colors } = useTheme();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formType, setFormType] = useState<'bank_account' | 'upi' | 'wallet'>('bank_account');
  const [saving, setSaving] = useState(false);

  // Form fields
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [walletId, setWalletId] = useState('');

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<{ methods: PaymentMethod[] }>(
        `/api/payments/methods?riderId=${riderId}`
      );
      setPaymentMethods(response.methods || []);
    } catch (error) {
      console.error('Failed to load payment methods:', error);
      // For demo purposes, use empty array
      setPaymentMethods([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMethod = async () => {
    setSaving(true);
    try {
      const methodData: any = {
        type: formType,
        isDefault: paymentMethods.length === 0,
      };

      if (formType === 'bank_account') {
        methodData.accountDetails = {
          accountHolderName,
          accountNumber,
          ifscCode,
          bankName,
        };
      } else if (formType === 'upi') {
        methodData.accountDetails = {
          upiId,
        };
      } else if (formType === 'wallet') {
        methodData.accountDetails = {
          walletId,
        };
      }

      await apiClient.post('/api/payments/methods', methodData);
      
      Alert.alert('Success', 'Payment method added successfully');
      resetForm();
      loadPaymentMethods();
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to add payment method'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (methodId: string) => {
    try {
      await apiClient.put(`/api/payments/methods/${methodId}/set-default`);
      loadPaymentMethods();
    } catch (error) {
      Alert.alert('Error', 'Failed to set default payment method');
    }
  };

  const handleDelete = async (methodId: string) => {
    Alert.alert(
      'Delete Payment Method',
      'Are you sure you want to delete this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete(`/api/payments/methods/${methodId}`);
              loadPaymentMethods();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete payment method');
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setShowAddForm(false);
    setAccountHolderName('');
    setAccountNumber('');
    setIfscCode('');
    setBankName('');
    setUpiId('');
    setWalletId('');
  };

  const getMethodIcon = (type: PaymentMethod['type']) => {
    switch (type) {
      case 'bank_account':
        return 'wallet';
      case 'upi':
        return 'phone';
      case 'wallet':
        return 'wallet';
      default:
        return 'wallet';
    }
  };

  const getMethodLabel = (type: PaymentMethod['type']) => {
    switch (type) {
      case 'bank_account':
        return 'Bank Account';
      case 'upi':
        return 'UPI';
      case 'wallet':
        return 'Wallet';
      default:
        return 'Unknown';
    }
  };

  const maskAccountNumber = (accountNumber?: string) => {
    if (!accountNumber) return '';
    if (accountNumber.length <= 4) return accountNumber;
    return `****${accountNumber.slice(-4)}`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          {...makeAccessibleButton('Go back', 'Double tap to go back to profile')}
        >
          <Icon name="chevron-left" size="md" color={colors.primary[600]} />
          <Text style={[styles.backButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>Payment Methods</Text>
        <View style={{ width: 60 }} />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]} allowFontScaling={true}>
            Loading payment methods...
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Add New Method Button */}
          {!showAddForm && (
            <Button
              title="Add Payment Method"
              onPress={() => setShowAddForm(true)}
              variant="primary"
              icon="plus"
              style={styles.addButton}
              accessibilityLabel="Add new payment method"
              accessibilityHint="Double tap to add a new payment method for payouts"
            />
          )}

          {/* Add Form */}
          {showAddForm && (
            <Card style={[styles.formCard, { backgroundColor: colors.background.primary }]}>
              <View style={styles.formHeader}>
                <Text style={[styles.formTitle, { color: colors.text.primary }]} allowFontScaling={true}>
                  Add Payment Method
                </Text>
                <Pressable
                  onPress={resetForm}
                  {...makeAccessibleButton('Cancel', 'Double tap to cancel adding payment method')}
                >
                  <Icon name="x" size="md" color={colors.text.secondary} />
                </Pressable>
              </View>

              {/* Type Selector */}
              <View style={styles.typeSelector}>
                {(['bank_account', 'upi', 'wallet'] as const).map((type) => (
                  <Pressable
                    key={type}
                    style={[
                      styles.typeOption,
                      {
                        backgroundColor: formType === type ? colors.primary[100] : colors.background.secondary,
                        borderColor: formType === type ? colors.primary[600] : colors.border.light,
                      },
                    ]}
                    onPress={() => setFormType(type)}
                    {...makeAccessibleButton(
                      `Select ${getMethodLabel(type)}`,
                      `Double tap to select ${getMethodLabel(type)} as payment method type`
                    )}
                  >
                    <Text
                      style={[
                        styles.typeOptionText,
                        { color: formType === type ? colors.primary[600] : colors.text.secondary },
                      ]}
                      allowFontScaling={true}
                    >
                      {getMethodLabel(type)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Form Fields */}
              {formType === 'bank_account' && (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                      Account Holder Name *
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: colors.background.secondary,
                          borderColor: colors.border.light,
                          color: colors.text.primary,
                        },
                      ]}
                      value={accountHolderName}
                      onChangeText={setAccountHolderName}
                      placeholder="Enter account holder name"
                      placeholderTextColor={colors.text.tertiary}
                      {...makeAccessibleInput('Account holder name', 'Enter the name as it appears on your bank account', true)}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                      Account Number *
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: colors.background.secondary,
                          borderColor: colors.border.light,
                          color: colors.text.primary,
                        },
                      ]}
                      value={accountNumber}
                      onChangeText={setAccountNumber}
                      placeholder="Enter account number"
                      placeholderTextColor={colors.text.tertiary}
                      keyboardType="numeric"
                      {...makeAccessibleInput('Account number', 'Enter your bank account number', true)}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                      IFSC Code *
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: colors.background.secondary,
                          borderColor: colors.border.light,
                          color: colors.text.primary,
                        },
                      ]}
                      value={ifscCode}
                      onChangeText={setIfscCode}
                      placeholder="Enter IFSC code"
                      placeholderTextColor={colors.text.tertiary}
                      autoCapitalize="characters"
                      {...makeAccessibleInput('IFSC code', 'Enter your bank IFSC code', true)}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                      Bank Name
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: colors.background.secondary,
                          borderColor: colors.border.light,
                          color: colors.text.primary,
                        },
                      ]}
                      value={bankName}
                      onChangeText={setBankName}
                      placeholder="Enter bank name"
                      placeholderTextColor={colors.text.tertiary}
                      {...makeAccessibleInput('Bank name', 'Enter your bank name')}
                    />
                  </View>
                </>
              )}

              {formType === 'upi' && (
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                    UPI ID *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.background.secondary,
                        borderColor: colors.border.light,
                        color: colors.text.primary,
                      },
                    ]}
                    value={upiId}
                    onChangeText={setUpiId}
                    placeholder="Enter UPI ID (e.g., name@paytm)"
                    placeholderTextColor={colors.text.tertiary}
                    autoCapitalize="none"
                    {...makeAccessibleInput('UPI ID', 'Enter your UPI ID', true)}
                  />
                </View>
              )}

              {formType === 'wallet' && (
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                    Wallet ID *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.background.secondary,
                        borderColor: colors.border.light,
                        color: colors.text.primary,
                      },
                    ]}
                    value={walletId}
                    onChangeText={setWalletId}
                    placeholder="Enter wallet ID"
                    placeholderTextColor={colors.text.tertiary}
                    {...makeAccessibleInput('Wallet ID', 'Enter your wallet ID', true)}
                  />
                </View>
              )}

              <Button
                title="Add Method"
                onPress={handleAddMethod}
                variant="primary"
                loading={saving}
                style={styles.saveButton}
                accessibilityLabel="Add payment method"
                accessibilityHint="Double tap to save the payment method"
              />
            </Card>
          )}

          {/* Payment Methods List */}
          {paymentMethods.length === 0 && !showAddForm ? (
            <Card style={styles.emptyCard}>
              <Icon name="wallet" size="xl" color={colors.text.tertiary} />
              <Text style={[styles.emptyText, { color: colors.text.secondary }]} allowFontScaling={true}>
                No payment methods
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.text.tertiary }]} allowFontScaling={true}>
                Add a payment method to receive payouts
              </Text>
            </Card>
          ) : (
            paymentMethods.map((method) => (
              <Card key={method._id} style={[styles.methodCard, { backgroundColor: colors.background.primary }]}>
                <View style={styles.methodHeader}>
                  <View style={[styles.methodIconContainer, { backgroundColor: colors.primary[100] }]}>
                    <Icon name={getMethodIcon(method.type)} size="lg" color={colors.primary[600]} />
                  </View>
                  <View style={styles.methodInfo}>
                    <Text style={[styles.methodType, { color: colors.text.primary }]} allowFontScaling={true}>
                      {getMethodLabel(method.type)}
                    </Text>
                    {method.type === 'bank_account' && (
                      <Text style={[styles.methodDetails, { color: colors.text.secondary }]} allowFontScaling={true}>
                        {maskAccountNumber(method.accountDetails.accountNumber)}
                        {method.accountDetails.bankName && ` • ${method.accountDetails.bankName}`}
                      </Text>
                    )}
                    {method.type === 'upi' && (
                      <Text style={[styles.methodDetails, { color: colors.text.secondary }]} allowFontScaling={true}>
                        {method.accountDetails.upiId}
                      </Text>
                    )}
                    {method.type === 'wallet' && (
                      <Text style={[styles.methodDetails, { color: colors.text.secondary }]} allowFontScaling={true}>
                        {method.accountDetails.walletId}
                      </Text>
                    )}
                  </View>
                  {method.isDefault && (
                    <View style={[styles.defaultBadge, { backgroundColor: colors.success[100] }]}>
                      <Text style={[styles.defaultBadgeText, { color: colors.success[600] }]} allowFontScaling={true}>
                        Default
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.methodActions}>
                  {!method.isDefault && (
                    <Button
                      title="Set as Default"
                      onPress={() => handleSetDefault(method._id)}
                      variant="outline"
                      size="sm"
                      style={styles.actionButton}
                      accessibilityLabel="Set as default payment method"
                    />
                  )}
                  <Pressable
                    style={[styles.deleteButton, { borderColor: colors.error[500] }]}
                    onPress={() => handleDelete(method._id)}
                    {...makeAccessibleButton('Delete payment method', 'Double tap to delete this payment method')}
                  >
                    <Icon name="trash-2" size="sm" color={colors.error[500]} />
                    <Text style={[styles.deleteButtonText, { color: colors.error[500] }]} allowFontScaling={true}>
                      Delete
                    </Text>
                  </Pressable>
                </View>
              </Card>
            ))
          )}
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  addButton: {
    marginBottom: spacing.sm,
  },
  formCard: {
    padding: spacing.md,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  formTitle: {
    ...typography.h5,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  typeOption: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeOptionText: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.body,
    marginBottom: spacing.xs,
  },
  input: {
    ...typography.body,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  saveButton: {
    marginTop: spacing.sm,
  },
  emptyCard: {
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
  methodCard: {
    padding: spacing.md,
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  methodIconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  methodInfo: {
    flex: 1,
  },
  methodType: {
    ...typography.h6,
    marginBottom: spacing.xs / 2,
  },
  methodDetails: {
    ...typography.bodySmall,
  },
  defaultBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  defaultBadgeText: {
    ...typography.caption,
    fontWeight: '600',
  },
  methodActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  actionButton: {
    flex: 1,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  deleteButtonText: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
});

