/**
 * Handover Order Screen Component
 * Screen for verifying OTP, collecting payment, and completing delivery
 * Matches Figma design exactly
 */

import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Linking,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import CallIcon from '../components/icons/CallIcon';
import CameraIcon from '../components/icons/CameraIcon';
import CashIcon from '../components/icons/CashIcon';
import CustomerAvatarIcon from '../components/icons/CustomerAvatarIcon';
import QRIcon from '../components/icons/QRIcon';
import RightArrowIcon from '../components/icons/RightArrowIcon';
import RupeeIcon from '../components/icons/RupeeIcon';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import handoverOrderStyles from '../styles/handoverOrderStyles';
import { scale } from '../utils/responsive';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
}

interface HandoverOrderScreenProps {
  orderId?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  estimatedPayout?: string;
  items?: string;
}

const CORRECT_OTP = '1234';

const ORDER_ITEMS: OrderItem[] = [
  { id: '1', name: 'Amul Milk 1L', quantity: 2 },
  { id: '2', name: 'Bread - White', quantity: 1 },
  { id: '3', name: 'Eggs - 6pcs', quantity: 1 },
  { id: '4', name: 'Tomatoes 500g', quantity: 1 },
  { id: '5', name: 'Onions 1kg', quantity: 1 },
  { id: '6', name: 'Rice 5kg', quantity: 1 },
  { id: '7', name: 'Cooking Oil 1L', quantity: 1 },
  { id: '8', name: 'Sugar 1kg', quantity: 1 },
];

export default function HandoverOrderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isMountedRef = useRef(true);
  const otpInputRef = useRef<TextInput>(null);

  // Extract params
  const orderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId || 'ORD240001';
  const customerName = Array.isArray(params.customerName) ? params.customerName[0] : params.customerName || 'Rajesh Kumar';
  const customerPhone = Array.isArray(params.customerPhone) ? params.customerPhone[0] : params.customerPhone || '+91 ***** *****';
  const estimatedPayout = Array.isArray(params.estimatedPayout) ? params.estimatedPayout[0] : params.estimatedPayout || '289';
  const items = Array.isArray(params.items) ? params.items[0] : params.items;

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'PENDING' | 'PAID'>('PENDING');
  const [paymentType, setPaymentType] = useState<'COD' | 'PREPAID'>('COD');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [focusedOtpIndex, setFocusedOtpIndex] = useState<number | null>(null);

  const totalItems = items ? parseInt(items, 10) : ORDER_ITEMS.reduce((sum, item) => sum + item.quantity, 0);
  // For prepaid, payment is always considered PAID. For COD, check paymentStatus
  const canProceed = otpVerified && (paymentType === 'PREPAID' || paymentStatus === 'PAID');

  useEffect(() => {
    isMountedRef.current = true;
    console.log('HandoverOrderScreen - Received params:', params);
    
    // Request camera permissions on mount
    (async () => {
      if (!isMountedRef.current) return;
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted' && isMountedRef.current) {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to take delivery photos.',
          [{ text: 'OK' }]
        );
      }
    })();
    
    return () => {
      isMountedRef.current = false;
    };
  }, [params]);

  // Auto-verify OTP when 4 digits entered
  useEffect(() => {
    if (otp.length === 4) {
      handleVerifyOtp(otp);
    } else {
      setOtpError(false);
    }
  }, [otp]);

  const handleBack = useCallback(() => {
    if (!isMountedRef.current) return;
    try {
      router.back();
    } catch (error) {
      console.error('Error handling back press:', error);
    }
  }, [router]);

  const handleCallCustomer = useCallback(async () => {
    if (!isMountedRef.current) return;
    try {
      console.log('Call customer');
      const url = `tel:${customerPhone.replace(/\*/g, '0')}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen && isMountedRef.current) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error('Error opening phone dialer:', error);
    }
  }, [customerPhone]);

  const handleOtpChange = useCallback((text: string) => {
    if (!isMountedRef.current) return;
    // Only allow numeric input, max 4 digits
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 4);
    setOtp(numericText);
    setOtpError(false);
  }, []);

  const handleVerifyOtp = useCallback((otpValue: string) => {
    if (!isMountedRef.current) return;
    if (otpValue.length === 4) {
      if (otpValue === CORRECT_OTP) {
        setOtpVerified(true);
        setOtpError(false);
      } else {
        setOtpVerified(false);
        setOtpError(true);
      }
    }
  }, []);

  const handleShowQR = useCallback(() => {
    if (!isMountedRef.current) return;
    console.log('Show QR code');
    // TODO: Implement QR code display
  }, []);

  const handleCashCollected = useCallback(() => {
    if (!isMountedRef.current) return;
    setPaymentStatus('PAID');
    console.log('Cash collected, payment status updated to PAID');
  }, []);

  const handleTogglePaymentType = useCallback(() => {
    if (!isMountedRef.current) return;
    setPaymentType((prev) => (prev === 'COD' ? 'PREPAID' : 'COD'));
    // Reset payment status when switching
    if (paymentType === 'COD') {
      setPaymentStatus('PENDING');
    }
    console.log('Payment type toggled to:', paymentType === 'COD' ? 'PREPAID' : 'COD');
  }, [paymentType]);

  const handleTakePhoto = useCallback(async () => {
    if (!isMountedRef.current) return;
    
    try {
      // Check camera permissions
      const { status } = await ImagePicker.getCameraPermissionsAsync();
      
      if (status !== 'granted') {
        // Request permission
        const { status: newStatus } = await ImagePicker.requestCameraPermissionsAsync();
        if (newStatus !== 'granted' && isMountedRef.current) {
          Alert.alert(
            'Permission Required',
            'Camera permission is required to take delivery photos. Please enable it in your device settings.',
            [{ text: 'OK' }]
          );
          return;
        }
      }
      
      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });
      
      if (!result.canceled && isMountedRef.current && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setPhotoUri(asset.uri);
        setHasPhoto(true);
        console.log('Photo captured:', asset.uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      if (isMountedRef.current) {
        Alert.alert(
          'Error',
          'Failed to take photo. Please try again.',
          [{ text: 'OK' }]
        );
      }
    }
  }, []);

  const handleBottomButtonPress = useCallback(() => {
    if (!isMountedRef.current) return;
    if (canProceed) {
      try {
        console.log('Collect Payment to Deliver - navigating to completion screen');
        router.push({
          pathname: '/delivery-complete',
          params: {
            orderId: orderId,
            customerName: customerName.split(' ')[0], // First name only
            estimatedPayout: estimatedPayout,
            incentive: '15', // Default incentive amount
            totalTime: '24m', // Default time
            distance: '4.1 km', // Default distance
          },
        });
      } catch (error) {
        console.error('Error navigating after handover:', error);
      }
    }
  }, [canProceed, router, orderId, customerName, estimatedPayout]);

  const handleOtpBoxPress = useCallback((index: number) => {
    if (!isMountedRef.current) return;
    // Focus on the next empty box or the box that was clicked
    const targetIndex = otp.length < 4 ? otp.length : index;
    setFocusedOtpIndex(targetIndex);
    otpInputRef.current?.focus();
  }, [otp.length]);

  const renderOtpBox = (index: number) => {
    const digit = otp[index] || '';
    const isFocused = focusedOtpIndex === index || (focusedOtpIndex === null && index === otp.length);
    const isLast = index === 3;

    return (
      <TouchableOpacity
        key={index}
        style={[
          handoverOrderStyles.otpInputBox,
          isLast && handoverOrderStyles.otpInputBoxLast,
          isFocused && handoverOrderStyles.otpInputBoxFocused,
        ]}
        onPress={() => handleOtpBoxPress(index)}
        activeOpacity={0.7}
      >
        <Text variant="body" color="#101828" style={handoverOrderStyles.otpInputText}>
          {digit}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderOrderItem = ({ item }: { item: OrderItem }) => (
    <View style={handoverOrderStyles.orderItem}>
      <Text variant="bodySm" color="#101828" style={handoverOrderStyles.orderItemName}>
        {item.name}
      </Text>
      <Text variant="bodySm" color="#6A7282" style={handoverOrderStyles.orderItemQuantity}>
        x{item.quantity}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={handoverOrderStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <Header
        title="Handover Order"
        subtitle="Verify OTP to complete delivery"
        onBack={handleBack}
      />

      {/* Content */}
      <ScrollView
        style={handoverOrderStyles.content}
        contentContainerStyle={{ gap: scale(24) }}
        showsVerticalScrollIndicator={false}
      >
        {/* Customer Card */}
        <View style={handoverOrderStyles.customerCard}>
          <View style={handoverOrderStyles.customerAvatarContainer}>
            <CustomerAvatarIcon
              size={scale(28)}
              color={Theme.colors.primaryMedium}
            />
          </View>
          <View style={handoverOrderStyles.customerInfo}>
            <Text variant="h3" color="#101828" style={handoverOrderStyles.customerName}>
              {customerName}
            </Text>
            <Text variant="bodySm" color="#6A7282" style={handoverOrderStyles.customerPhone}>
              {customerPhone}
            </Text>
          </View>
          <TouchableOpacity
            style={handoverOrderStyles.callButton}
            onPress={handleCallCustomer}
            activeOpacity={0.8}
          >
            <CallIcon size={scale(16)} color={Theme.colors.white} />
          </TouchableOpacity>
        </View>

        {/* OTP Section */}
        <View style={handoverOrderStyles.otpSection}>
          <View style={handoverOrderStyles.otpSectionHeader}>
            <Text variant="h3" color="#101828" style={handoverOrderStyles.otpSectionTitle}>
              Enter Delivery OTP
            </Text>
            <Text variant="bodySm" color="#6A7282" style={handoverOrderStyles.otpSectionSubtitle}>
              Ask customer for 4-digit OTP
            </Text>
          </View>
          <View style={handoverOrderStyles.otpInputContainer}>
            {[0, 1, 2, 3].map(renderOtpBox)}
          </View>
          {/* Hidden TextInput for OTP */}
          <TextInput
            ref={otpInputRef}
            value={otp}
            onChangeText={handleOtpChange}
            keyboardType="number-pad"
            maxLength={4}
            style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
            onFocus={() => setFocusedOtpIndex(otp.length)}
            onBlur={() => setFocusedOtpIndex(null)}
          />
          {/* Error Banner */}
          {otpError && (
            <View style={handoverOrderStyles.otpErrorBanner}>
              <View style={handoverOrderStyles.otpErrorIcon}>
                <Text variant="caption" color={Theme.colors.white} style={handoverOrderStyles.otpErrorIconText}>
                  ✕
                </Text>
              </View>
              <Text variant="bodySm" color="#E7000B" style={handoverOrderStyles.otpErrorText}>
                Invalid OTP. Please try again.
              </Text>
            </View>
          )}
        </View>

        {/* Payment Details Section */}
        <View style={handoverOrderStyles.paymentSection}>
          <View style={handoverOrderStyles.paymentSectionHeader}>
            <Text variant="h3" color="#101828" style={handoverOrderStyles.paymentSectionTitle}>
              Payment Details
            </Text>
            <TouchableOpacity
              style={handoverOrderStyles.devToggleButton}
              onPress={handleTogglePaymentType}
              activeOpacity={0.7}
            >
              <Text variant="caption" color="#6A7282" style={handoverOrderStyles.devToggleText}>
                {paymentType === 'COD' ? 'Dev: Switch to Prepaid' : 'Dev: Switch to COD'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={handoverOrderStyles.paymentCard}>
            {paymentType === 'COD' ? (
              <>
                <View style={handoverOrderStyles.paymentAmountRow}>
                  <View style={handoverOrderStyles.paymentAmountLeft}>
                    <Text variant="caption" color="#6A7282" style={handoverOrderStyles.paymentAmountLabel}>
                      Amount to Collect
                    </Text>
                    <View style={handoverOrderStyles.paymentAmountValue}>
                      <RupeeIcon size={scale(17.5)} color="#101828" />
                      <Text variant="h2" color="#101828" style={handoverOrderStyles.paymentAmountText}>
                        {estimatedPayout}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      handoverOrderStyles.paymentStatusBadge,
                      paymentStatus === 'PENDING'
                        ? handoverOrderStyles.paymentStatusBadgePending
                        : handoverOrderStyles.paymentStatusBadgePaid,
                    ]}
                  >
                    <Text
                      variant="caption"
                      color={paymentStatus === 'PENDING' ? '#F54900' : '#32C96A'}
                      style={[
                        handoverOrderStyles.paymentStatusText,
                        paymentStatus === 'PENDING'
                          ? handoverOrderStyles.paymentStatusTextPending
                          : handoverOrderStyles.paymentStatusTextPaid,
                      ]}
                    >
                      {paymentStatus}
                    </Text>
                  </View>
                </View>
                <View style={handoverOrderStyles.paymentButtonsRow}>
                  <TouchableOpacity
                    style={handoverOrderStyles.showQRButton}
                    onPress={handleShowQR}
                    activeOpacity={0.7}
                  >
                    <QRIcon size={scale(14)} color="#0A0A0A" />
                    <Text variant="bodySm" color="#0A0A0A" style={handoverOrderStyles.showQRButtonText}>
                      Show QR
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={handoverOrderStyles.cashCollectedButton}
                    onPress={handleCashCollected}
                    activeOpacity={0.8}
                  >
                    <CashIcon size={scale(14)} color={Theme.colors.white} />
                    <Text variant="bodySm" color={Theme.colors.white} style={handoverOrderStyles.cashCollectedButtonText}>
                      Cash Collected
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <View style={handoverOrderStyles.paymentPrepaidRow}>
                  <View style={handoverOrderStyles.paymentPrepaidLeft}>
                    <Text variant="caption" color="#6A7282" style={handoverOrderStyles.paymentPrepaidLabel}>
                      Order Amount
                    </Text>
                    <View style={handoverOrderStyles.paymentPrepaidValue}>
                      <RupeeIcon size={scale(14)} color="#101828" />
                      <Text variant="body" color="#101828" style={handoverOrderStyles.paymentPrepaidText}>
                        {estimatedPayout}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={handoverOrderStyles.paymentPrepaidStatusRow}>
                  <Text variant="caption" color="#6A7282" style={handoverOrderStyles.paymentPrepaidStatusLabel}>
                    Payment Status
                  </Text>
                  <View style={handoverOrderStyles.paymentPrepaidStatusBadge}>
                    <View style={handoverOrderStyles.paymentPrepaidStatusDot} />
                    <Text variant="caption" color="#32C96A" style={handoverOrderStyles.paymentPrepaidStatusText}>
                      PAID ONLINE
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Delivery Proof Section */}
        <View style={handoverOrderStyles.deliveryProofSection}>
          <Text variant="h3" color="#101828" style={handoverOrderStyles.deliveryProofTitle}>
            Delivery Proof
          </Text>
          <TouchableOpacity
            style={[
              handoverOrderStyles.deliveryProofCard,
              hasPhoto && handoverOrderStyles.deliveryProofCardWithPhoto,
            ]}
            onPress={handleTakePhoto}
            activeOpacity={0.7}
          >
            {hasPhoto && photoUri ? (
              <>
                <Image
                  source={{ uri: photoUri }}
                  style={handoverOrderStyles.deliveryProofPhoto}
                  resizeMode="cover"
                />
                <Text variant="bodySm" color="#6A7282" style={handoverOrderStyles.deliveryProofText}>
                  Photo captured
                </Text>
              </>
            ) : (
              <>
                <View style={handoverOrderStyles.deliveryProofIcon}>
                  <CameraIcon size={scale(21)} color="#6A7282" />
                </View>
                <Text variant="bodySm" color="#6A7282" style={handoverOrderStyles.deliveryProofText}>
                  Tap to take photo
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Order Items Section */}
        <View style={handoverOrderStyles.itemsSection}>
          <Text variant="h3" color="#101828" style={handoverOrderStyles.itemsTitle}>
            Order Items ({totalItems})
          </Text>
          <View style={handoverOrderStyles.itemsCard}>
            <FlatList
              data={ORDER_ITEMS}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={handoverOrderStyles.orderItemSeparator} />}
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={handoverOrderStyles.bottomButtonContainer}>
        <TouchableOpacity
          style={[
            handoverOrderStyles.bottomButton,
            !canProceed && handoverOrderStyles.bottomButtonDisabled,
          ]}
          onPress={handleBottomButtonPress}
          activeOpacity={canProceed ? 0.8 : 1}
          disabled={!canProceed}
        >
          {/* Left Circle */}
          <View style={handoverOrderStyles.bottomButtonLeftCircle}>
            <RightArrowIcon size={scale(17.5)} color={Theme.colors.white} />
          </View>

          {/* Center Text */}
          <Text variant="body" color={Theme.colors.white} style={handoverOrderStyles.bottomButtonText}>
            Collect Payment to Deliver
          </Text>

          {/* Right Icon Circle */}
          <View style={handoverOrderStyles.bottomButtonRightIcon}>
            <RightArrowIcon size={scale(21)} color="#32C96A" />
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

