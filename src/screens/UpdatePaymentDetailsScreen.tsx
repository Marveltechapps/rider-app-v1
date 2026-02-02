/**
 * Update Payment Details Screen Component
 * Allows users to add/update bank account or UPI details
 * Matches Figma design exactly
 */

import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormInput from '../components/common/FormInput';
import InfoBanner from '../components/common/InfoBanner';
import Text from '../components/common/Text';
import CircleInfoIcon from '../components/icons/CircleInfoIcon';
import Header from '../components/layout/Header';
import PaymentSegmentControl, { PaymentTab } from '../components/PaymentSegmentControl';
import { usePayment } from '../contexts/PaymentContext';
import updatePaymentStyles from '../styles/updatePaymentStyles';
import { BankDetails, UpiDetails } from '../types/payment';
import { scale } from '../utils/responsive';

export default function UpdatePaymentDetailsScreen() {
  const router = useRouter();
  const { updateBankDetails, updateUpiDetails } = usePayment();
  const [activeTab, setActiveTab] = useState<PaymentTab>('bank');
  const [isSaving, setIsSaving] = useState(false);

  // Bank form state (all editable)
  const [bankForm, setBankForm] = useState<BankDetails>({
    accountHolderName: 'Rajesh Kumar',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
  });
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [bankErrors, setBankErrors] = useState<{ [key: string]: string }>({});

  // UPI form state
  const [upiForm, setUpiForm] = useState<UpiDetails>({
    accountHolderName: 'Rajesh Kumar',
    upiId: '',
  });
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [upiErrors, setUpiErrors] = useState<{ [key: string]: string }>({});

  const handleFindIfsc = useCallback(() => {
    Alert.alert('Find IFSC Code', 'Opening IFSC finder...');
    // TODO: Implement IFSC finder
  }, []);

  const handleVerifyUpi = useCallback(() => {
    // Validate UPI ID
    if (!upiForm.upiId.includes('@')) {
      setUpiErrors({ upiId: 'Invalid UPI ID format' });
      return;
    }

    setIsUpiVerified(true);
    setUpiErrors({});
    Alert.alert('UPI Verification', 'We will deposit ₹1 to verify this UPI ID');
  }, [upiForm.upiId]);

  const validateBankForm = useCallback(() => {
    const errors: { [key: string]: string } = {};

    if (!bankForm.accountHolderName.trim()) {
      errors.accountHolderName = 'Account holder name is required';
    }
    if (!bankForm.accountNumber.trim()) {
      errors.accountNumber = 'Account number is required';
    }
    if (!confirmAccountNumber.trim()) {
      errors.confirmAccountNumber = 'Please confirm account number';
    } else if (bankForm.accountNumber !== confirmAccountNumber) {
      errors.confirmAccountNumber = 'Account numbers do not match';
    }
    if (!bankForm.ifscCode.trim()) {
      errors.ifscCode = 'IFSC code is required';
    } else if (bankForm.ifscCode.length < 8) {
      errors.ifscCode = 'Invalid IFSC code';
    }

    setBankErrors(errors);
    return Object.keys(errors).length === 0;
  }, [bankForm, confirmAccountNumber]);

  const handleSave = useCallback(async () => {
    if (activeTab === 'bank') {
      if (!validateBankForm()) {
        return;
      }
    } else {
      // UPI tab
      if (!isUpiVerified) {
        Alert.alert('Verification Required', 'Please verify your UPI ID first');
        return;
      }
    }

    setIsSaving(true);

    // Simulate API call
    setTimeout(() => {
      // Save to context before navigating
      if (activeTab === 'bank') {
        updateBankDetails({
          ...bankForm,
          bankName: 'HDFC Bank', // You can determine bank from IFSC
        });
      } else {
        updateUpiDetails(upiForm);
      }

      setIsSaving(false);
      // Navigate to success screen
      router.push({
        pathname: '/payment-verify-success',
        params: {
          method: activeTab,
          accountHolder: activeTab === 'bank' ? bankForm.accountHolderName : upiForm.accountHolderName,
          detail: activeTab === 'bank' ? bankForm.accountNumber : upiForm.upiId,
        },
      } as any);
    }, 1500);
  }, [activeTab, validateBankForm, isUpiVerified, bankForm, upiForm, router, updateBankDetails, updateUpiDetails]);

  const isSaveDisabled =
    isSaving ||
    (activeTab === 'bank' && Object.keys(bankErrors).length > 0) ||
    (activeTab === 'upi' && !isUpiVerified);

  return (
    <SafeAreaView style={updatePaymentStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <Header
        title="Update Payment Details"
        onBack={() => router.back()}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={updatePaymentStyles.keyboardView}
      >
        <ScrollView
          style={updatePaymentStyles.scrollView}
          contentContainerStyle={updatePaymentStyles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Info Banner */}
          <InfoBanner
            icon={<CircleInfoIcon size={scale(17.5)} color="#155DFC" />}
            message="Ensure the details belong to you. Using someone else's account may lead to payment delays or account suspension."
            backgroundColor="#EFF6FF"
            textColor="#1447E6"
            borderColor="#DBEAFE"
          />

          {/* Tab Control */}
          <View style={updatePaymentStyles.tabContainer}>
            <PaymentSegmentControl activeTab={activeTab} onChangeTab={setActiveTab} />

            {/* Form Panel */}
            <View style={updatePaymentStyles.formPanel}>
              {activeTab === 'bank' ? (
                // Bank Account Form
                <View style={updatePaymentStyles.formContent}>
                  <FormInput
                    label="Account Holder Name"
                    value={bankForm.accountHolderName}
                    placeholder="Enter account holder name"
                    onChangeText={(text) => {
                      setBankForm((prev) => ({ ...prev, accountHolderName: text }));
                      if (bankErrors.accountHolderName) {
                        setBankErrors((prev) => ({ ...prev, accountHolderName: '' }));
                      }
                    }}
                    error={bankErrors.accountHolderName}
                    autoCapitalize="words"
                    height={44}
                  />

                  <FormInput
                    label="Account Number"
                    value={bankForm.accountNumber}
                    placeholder="Enter account number"
                    onChangeText={(text) => {
                      setBankForm((prev) => ({ ...prev, accountNumber: text }));
                      if (bankErrors.accountNumber) {
                        setBankErrors((prev) => ({ ...prev, accountNumber: '' }));
                      }
                    }}
                    error={bankErrors.accountNumber}
                    keyboardType="number-pad"
                    height={44}
                  />

                  <FormInput
                    label="Confirm Account Number"
                    value={confirmAccountNumber}
                    placeholder="Re-enter account number"
                    onChangeText={(text) => {
                      setConfirmAccountNumber(text);
                      if (bankErrors.confirmAccountNumber) {
                        setBankErrors((prev) => ({ ...prev, confirmAccountNumber: '' }));
                      }
                    }}
                    error={bankErrors.confirmAccountNumber}
                    keyboardType="number-pad"
                    height={44}
                  />

                  <FormInput
                    label="IFSC Code"
                    value={bankForm.ifscCode}
                    placeholder="Enter IFSC code"
                    onChangeText={(text) => {
                      setBankForm((prev) => ({ ...prev, ifscCode: text.toUpperCase() }));
                      if (bankErrors.ifscCode) {
                        setBankErrors((prev) => ({ ...prev, ifscCode: '' }));
                      }
                    }}
                    error={bankErrors.ifscCode}
                    autoCapitalize="characters"
                    height={44}
                    rightElement={
                      <TouchableOpacity
                        style={updatePaymentStyles.findIfscButton}
                        onPress={handleFindIfsc}
                        activeOpacity={0.7}
                      >
                        <Text variant="caption" color="#32C96A" style={updatePaymentStyles.findIfscText}>
                          FIND IFSC
                        </Text>
                      </TouchableOpacity>
                    }
                  />
                </View>
              ) : (
                // UPI ID Form
                <View style={updatePaymentStyles.formContent}>
                  <FormInput
                    label="Account Holder Name"
                    value={upiForm.accountHolderName}
                    placeholder="Enter account holder name"
                    onChangeText={(text) => {
                      setUpiForm((prev) => ({ ...prev, accountHolderName: text }));
                    }}
                    autoCapitalize="words"
                    height={44}
                  />

                  <FormInput
                    label="UPI ID"
                    value={upiForm.upiId}
                    placeholder="yourname@upi"
                    onChangeText={(text) => {
                      setUpiForm((prev) => ({ ...prev, upiId: text }));
                      setIsUpiVerified(false);
                      if (upiErrors.upiId) {
                        setUpiErrors((prev) => ({ ...prev, upiId: '' }));
                      }
                    }}
                    error={upiErrors.upiId}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    height={44}
                    rightElement={
                      <TouchableOpacity
                        style={updatePaymentStyles.verifyButton}
                        onPress={handleVerifyUpi}
                        activeOpacity={0.7}
                      >
                        <Text variant="caption" color="#32C96A" style={updatePaymentStyles.verifyButtonText}>
                          VERIFY
                        </Text>
                      </TouchableOpacity>
                    }
                  />

                  {isUpiVerified && (
                    <Text variant="caption" color="#32C96A" style={updatePaymentStyles.verificationNote}>
                      We will deposit ₹1 to verify this UPI ID
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>

          {/* Verify & Save Button */}
          <TouchableOpacity
            style={[
              updatePaymentStyles.saveButton,
              isSaveDisabled && updatePaymentStyles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={isSaveDisabled}
            activeOpacity={0.8}
          >
            <Text variant="h3" style={updatePaymentStyles.saveButtonText} numberOfLines={1}>
              {isSaving ? 'Verifying...' : 'Verify & Save'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

