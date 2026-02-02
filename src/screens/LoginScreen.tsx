/**
 * Login Screen Component
 * Mobile login screen matching Figma design
 * 
 * @component
 * @example
 * <LoginScreen />
 */

import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/common/Button';
import Text from '../components/common/Text';
import ArrowLeftIcon from '../components/icons/ArrowLeftIcon';
import ArrowRightIcon from '../components/icons/ArrowRightIcon';
import BackIcon from '../components/icons/BackIcon';
import ParcelIcon from '../components/icons/ParcelIcon';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode] = useState('+91');

  const handlePhoneChange = (text: string) => {
    // Only allow digits and limit to 10 digits
    const digitsOnly = text.replace(/\D/g, '');
    if (digitsOnly.length <= 10) {
      setPhoneNumber(digitsOnly);
    }
  };

  const handleContinue = () => {
    // Navigate to OTP screen with phone number
    const fullPhoneNumber = `${countryCode} ${phoneNumber}`;
    router.push({
      pathname: '/otp',
      params: { phoneNumber: fullPhoneNumber },
    });
  };

  const handleSkipLogin = () => {
    // Navigate directly to home page
    router.replace('/home');
  };

  const handleBack = () => {
    router.back();
  };

  const isPhoneValid = phoneNumber.length === 10;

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
                Welcome to QuickRider
              </Text>

              {/* Subtitle */}
              <Text variant="loginSubtitle" color={Theme.colors.textGrey} style={styles.subtitle}>
                Enter your mobile number to get started
              </Text>
            </View>

            {/* Form Section */}
            <View style={styles.formSection}>
              {/* Mobile Number Input */}
              <View style={styles.inputGroup}>
                <Text variant="loginLabel" color={Theme.colors.textLabel} style={styles.label}>
                  Mobile Number
                </Text>

                <View style={styles.phoneInputContainer}>
                  {/* Country Code */}
                  <View style={styles.countryCodeContainer}>
                    <Text style={styles.countryCodeText}>
                      {countryCode}
                    </Text>
                  </View>

                  {/* Phone Input */}
                  <View style={styles.phoneInputWrapper}>
                    <TextInput
                      style={styles.phoneInputText}
                      value={phoneNumber}
                      onChangeText={handlePhoneChange}
                      placeholder="98765 43210"
                      placeholderTextColor={Theme.colors.textLight}
                      keyboardType="phone-pad"
                      maxLength={10}
                    />
                  </View>
                </View>

                {/* Info Box */}
                <View style={styles.infoBoxContainer}>
                <View style={styles.infoBox}>
                    <View style={styles.infoTextContainer}>
                      <Text 
                        variant="loginInfo" 
                        color="#32C96A" 
                        style={styles.infoText}
                      >
                    🔒 We'll send you an OTP to verify your number
                  </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          {/* Continue Button */}
          <Button
            title="Continue"
            onPress={handleContinue}
            variant="primary"
            size="medium"
            disabled={!isPhoneValid}
            icon={<ArrowRightIcon size={scale(14)} color="#FFFFFF" />}
            iconPosition="right"
            style={styles.continueButton}
          />

          {/* Terms Text */}
          <Text variant="loginTerms" color={Theme.colors.textLight} style={styles.termsText}>
            By continuing, you agree to our Terms & Privacy Policy
          </Text>

          {/* Dev Skip Button */}
          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkipLogin}
            activeOpacity={0.7}
          >
            <ArrowLeftIcon size={scale(10.5)} color={Theme.colors.textLight} />
            <Text variant="loginSkip" color={Theme.colors.textLight} style={styles.skipText}>
              Dev: Skip Login
            </Text>
          </TouchableOpacity>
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
    marginBottom: verticalScale(28),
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
    ...Theme.shadows.medium,
  },
  title: {
    marginBottom: verticalScale(10.5),
  },
  subtitle: {
    // Subtitle styles
  },
  formSection: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: verticalScale(21),
  },
  label: {
    marginBottom: verticalScale(10.5),
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10.5),
    marginBottom: verticalScale(10.5),
  },
  countryCodeContainer: {
    width: scale(60),
    height: scale(44),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: Theme.borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.small,
  },
  countryCodeText: {
    fontSize: 14,
    fontFamily: Theme.typography.loginInput.fontFamily,
    lineHeight: 14 * 1.5,
    color: Theme.colors.textDark,
  },
  phoneInputWrapper: {
    flex: 1,
    height: scale(44),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: Theme.borderRadius.lg,
    paddingHorizontal: Theme.spacing.md,
    justifyContent: 'center',
    ...Theme.shadows.small,
  },
  phoneInputText: {
    flex: 1,
    fontSize: 14,
    fontFamily: Theme.typography.loginInput.fontFamily,
    lineHeight: 14 * 1.5,
    color: Theme.colors.textDark,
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
  bottomSection: {
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(28),
    paddingBottom: verticalScale(21),
    backgroundColor: Theme.colors.backgroundLight,
    gap: verticalScale(21),
  },
  continueButton: {
    ...Theme.shadows.buttonPrimary,
  },
  termsText: {
    textAlign: 'center',
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: scale(28),
    gap: scale(4),
    opacity: 0.5,
  },
  skipText: {
    // Skip text styles
  },
});

