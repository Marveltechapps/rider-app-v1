/**
 * OTP Verification Screen Component
 * Mobile OTP verification screen matching Figma design
 * 
 * @component
 * @example
 * <OTPScreen phoneNumber="+91 98765 43210" />
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';
import Text from '../components/common/Text';
import Button from '../components/common/Button';
import ParcelIcon from '../components/icons/ParcelIcon';
import BackIcon from '../components/icons/BackIcon';
import ArrowRightIcon from '../components/icons/ArrowRightIcon';
import { useUser } from '../contexts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OTPScreenProps {
  phoneNumber?: string;
}

export default function OTPScreen({ phoneNumber = '+91 98765 43210' }: OTPScreenProps) {
  const router = useRouter();
  const { updateUserData } = useUser();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(0);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Auto-focus first input on mount
  useEffect(() => {
    // Small delay to ensure the screen is fully rendered
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Timer countdown
  useEffect(() => {
    if (timer > 0 && !canResend) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer, canResend]);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      // Handle paste
      const pastedOtp = value.slice(0, 4).split('');
      const newOtp = [...otp];
      pastedOtp.forEach((char, i) => {
        if (index + i < 4) {
          newOtp[index + i] = char;
        }
      });
      setOtp(newOtp);
      
      // Focus next empty input or last input
      const nextIndex = Math.min(index + pastedOtp.length, 3);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all 4 digits are entered
    if (newOtp.every((digit) => digit !== '') && newOtp.join('').length === 4) {
      handleVerifyOtp(newOtp.join(''));
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = (otpValue: string) => {
    // Handle OTP verification logic here
    console.log('Verifying OTP:', otpValue);
    
    // Save phone number to user context
    updateUserData({ phoneNumber: phoneNumber as string });
    
    // Navigate to search location screen on success
    router.replace('/search-location');
  };

  const handleResendOtp = () => {
    if (canResend) {
      // Reset timer to 30 seconds
      setTimer(30);
      setCanResend(false);
      // Clear OTP inputs
      setOtp(['', '', '', '']);
      // Focus first input
      inputRefs.current[0]?.focus();
      // Resend OTP logic here - call your API to regenerate OTP
      console.log('Resending OTP to:', phoneNumber);
      // TODO: Add API call to resend OTP
      // Example: await resendOTP(phoneNumber);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const isOtpComplete = otp.every((digit) => digit !== '') && otp.join('').length === 4;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        {/* Scrollable Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Header Section */}
            <View style={styles.header}>
              {/* Back Button */}
              <TouchableOpacity
                style={styles.backButton}
                onPress={handleBack}
                activeOpacity={0.7}
              >
                <BackIcon size={scale(42)} />
              </TouchableOpacity>

              {/* App Icon */}
              <View style={styles.iconContainer}>
                <View style={styles.iconBackground}>
                  <ParcelIcon size={scale(28)} color="#FFFFFF" />
                </View>
              </View>

              {/* Title */}
              <Text variant="loginTitle" color={Theme.colors.textDark} style={styles.title}>
                Enter OTP
              </Text>

              {/* Subtitle */}
              <View style={styles.subtitleContainer}>
                <Text variant="loginSubtitle" color={Theme.colors.textGrey} style={styles.subtitle}>
                  We've sent a 4-digit code to
                </Text>
                <Text variant="loginLabel" color={Theme.colors.textDark} style={styles.phoneNumber}>
                  {phoneNumber}
                </Text>
              </View>
            </View>

            {/* OTP Input Section */}
            <View style={styles.otpSection}>
              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <View
                    key={index}
                    style={[
                      styles.otpInputBox,
                      focusedIndex === index && styles.otpInputBoxActive,
                    ]}
                  >
                    <TextInput
                      ref={(ref) => (inputRefs.current[index] = ref)}
                      style={styles.otpInput}
                      value={digit}
                      onChangeText={(value) => handleOtpChange(value, index)}
                      onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                      onFocus={() => setFocusedIndex(index)}
                      onBlur={() => setFocusedIndex(null)}
                      keyboardType="number-pad"
                      maxLength={1}
                      selectTextOnFocus
                      textAlign="center"
                    />
                  </View>
                ))}
              </View>
            </View>

            {/* Resend OTP Section */}
            <View style={styles.resendSection}>
              {!canResend ? (
                <Text variant="loginSubtitle" color={Theme.colors.textLight} style={styles.resendText}>
                  Resend OTP in{' '}
                  <Text variant="loginLabel" color={Theme.colors.primaryMedium} style={styles.timerText}>
                    {timer}s
                  </Text>
                </Text>
              ) : (
                <TouchableOpacity
                  onPress={handleResendOtp}
                  activeOpacity={0.7}
                  style={styles.resendButton}
                >
                  <Text variant="loginLabel" color={Theme.colors.primaryMedium} style={styles.resendButtonText}>
                    Resend OTP
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          {/* Info Box */}
          <View style={styles.infoBoxContainer}>
            <View style={styles.infoBox}>
              <View style={styles.infoTextContainer}>
                <Text variant="loginInfo" color="#32C96A" style={styles.infoText}>
                  ✨ OTP will auto-verify when entered
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.backgroundLight,
  },
  mainContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(21),
  },
  content: {
    width: '100%',
    maxWidth: scale(360),
    alignSelf: 'center',
  },
  header: {
    marginBottom: verticalScale(21),
  },
  backButton: {
    width: scale(42),
    height: scale(42),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: Theme.borderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(28),
    // Figma shadow: 0px 1px 2px -1px rgba(0, 0, 0, 0.1), 0px 1px 3px 0px rgba(0, 0, 0, 0.1)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    elevation: 2,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(42),
  },
  iconBackground: {
    width: scale(56),
    height: scale(56),
    backgroundColor: Theme.colors.primaryMedium,
    borderRadius: Theme.borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.buttonPrimary,
  },
  title: {
    marginBottom: verticalScale(10.5),
    textAlign: 'left',
  },
  subtitleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  subtitle: {
    marginRight: scale(4),
  },
  phoneNumber: {
    // Phone number styles
  },
  otpSection: {
    width: '100%',
    marginBottom: verticalScale(21),
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: scale(10.5),
    width: '100%',
  },
  otpInputBox: {
    width: scale(56),
    height: scale(56),
    backgroundColor: Theme.colors.white,
    borderWidth: 2,
    borderColor: Theme.colors.borderGrey,
    borderRadius: Theme.borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.small,
  },
  otpInputBoxActive: {
    borderColor: '#CEE3D7',
  },
  otpInputBoxFilled: {
    borderColor: Theme.colors.borderGrey,
  },
  otpInput: {
    width: '100%',
    height: '100%',
    fontSize: Theme.typography.loginTitle.fontSize,
    fontFamily: Theme.typography.loginTitle.fontFamily,
    fontWeight: Theme.typography.loginTitle.fontWeight,
    color: Theme.colors.textDark,
    textAlign: 'center',
  },
  resendSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: verticalScale(21),
  },
  resendText: {
    textAlign: 'center',
  },
  timerText: {
    textAlign: 'center',
  },
  resendButton: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
  },
  resendButtonText: {
    textAlign: 'center',
    color: Theme.colors.primaryMedium,
  },
  bottomSection: {
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(28),
    paddingBottom: verticalScale(21),
    backgroundColor: Theme.colors.backgroundLight,
  },
  infoBoxContainer: {
    width: '100%',
    alignItems: 'center',
  },
  infoBox: {
    backgroundColor: 'rgba(50, 201, 106, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(50, 201, 106, 0.2)',
    borderRadius: scale(14),
    paddingHorizontal: scale(15),
    paddingTop: scale(1),
    paddingBottom: scale(1),
    height: scale(47.5),
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  infoTextContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    textAlign: 'center',
    width: '100%',
  },
});

