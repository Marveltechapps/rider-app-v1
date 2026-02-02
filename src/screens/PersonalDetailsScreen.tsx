/**
 * Personal Details Screen Component
 * User enters name, email, and verifies phone number
 * 
 * @component
 * @example
 * <PersonalDetailsScreen />
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import ArrowRightIcon from '../components/icons/ArrowRightIcon';
import Header from '../components/layout/Header';
import UserIcon from '../components/icons/UserIcon';
import { Theme } from '../constants/Theme';
import { useUser } from '../contexts';
import { scale, verticalScale } from '../utils/responsive';

export default function PersonalDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { userData, updateUserData } = useUser();
  
  const [name, setName] = useState(userData.name || '');
  const [email, setEmail] = useState(userData.email || '');
  const phoneNumber = userData.phoneNumber;
  const profilePhotoUri = params.selfieUri as string | null;
  const vehicleType = params.vehicleType as string;
  const vehicleNumber = params.vehicleNumber as string | null;
  
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');

  const handleBack = () => {
    router.back();
  };

  const validateName = (text: string): boolean => {
    // Name should be at least 2 characters and only letters and spaces
    return text.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(text);
  };

  const validateEmail = (text: string): boolean => {
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(text);
  };

  const handleNameChange = (text: string) => {
    setName(text);
    if (nameError) setNameError('');
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) setEmailError('');
  };

  const handleContinue = () => {
    let hasError = false;

    // Validate name
    if (!name.trim()) {
      setNameError('Name is required');
      hasError = true;
    } else if (!validateName(name)) {
      setNameError('Please enter a valid name (letters only, min 2 characters)');
      hasError = true;
    }

    // Validate email
    if (!email.trim()) {
      setEmailError('Email is required');
      hasError = true;
    } else if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    // Save user data to context
    updateUserData({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phoneNumber: phoneNumber as string,
      profilePhotoUri: profilePhotoUri,
      vehicleType: vehicleType,
      vehicleNumber: vehicleNumber,
    });

    // Navigate to KYC upload screen
    router.replace('/kyc-upload');
  };

  const isContinueEnabled = name.trim().length >= 2 && 
                           validateName(name) && 
                           email.trim().length > 0 && 
                           validateEmail(email);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <View style={styles.mainContainer}>
          <Header
            title="Personal Details"
            subtitle="Complete your profile information"
            onBack={handleBack}
          />

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {/* Profile Photo Display */}
              <View style={styles.profilePhotoSection}>
                <View style={styles.profilePhotoContainer}>
                  {profilePhotoUri ? (
                    <Image
                      source={{ uri: profilePhotoUri as string }}
                      style={styles.profilePhoto}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.profilePhotoPlaceholder}>
                      <UserIcon size={scale(24)} color={Theme.colors.textLight} />
                    </View>
                  )}
                </View>
              </View>

              {/* Name Input Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Full Name</Text>
                
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, nameError && styles.inputError]}
                    placeholder="Enter your full name"
                    placeholderTextColor="#717182"
                    value={name}
                    onChangeText={handleNameChange}
                    autoCapitalize="words"
                  />
                </View>
                
                {nameError ? (
                  <Text style={styles.errorText}>{nameError}</Text>
                ) : null}

                <Text style={styles.helperText}>
                  Enter your name as per government ID
                </Text>
              </View>

              {/* Email Input Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Email Address</Text>
                
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, emailError && styles.inputError]}
                    placeholder="Enter your email address"
                    placeholderTextColor="#717182"
                    value={email}
                    onChangeText={handleEmailChange}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                
                {emailError ? (
                  <Text style={styles.errorText}>{emailError}</Text>
                ) : null}

                <Text style={styles.helperText}>
                  We'll send important updates to this email
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Fixed Bottom Section */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={[
                styles.continueButton,
                !isContinueEnabled && styles.continueButtonDisabled,
              ]}
              onPress={handleContinue}
              disabled={!isContinueEnabled}
              activeOpacity={0.7}
            >
              <Text
                variant="loginButton"
                color={!isContinueEnabled ? Theme.colors.textLight : Theme.colors.white}
                style={styles.continueButtonText}
              >
                Continue
              </Text>
              <ArrowRightIcon
                size={scale(14)}
                color={!isContinueEnabled ? Theme.colors.textLight : Theme.colors.white}
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.backgroundLight,
  },
  keyboardAvoid: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: verticalScale(21),
    paddingBottom: verticalScale(21),
  },
  content: {
    width: '100%',
    maxWidth: scale(360),
    alignSelf: 'center',
    gap: verticalScale(28),
  },
  profilePhotoSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  profilePhotoContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Theme.colors.primaryMedium,
  },
  profilePhoto: {
    width: '100%',
    height: '100%',
  },
  profilePhotoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Theme.colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    width: '100%',
    gap: scale(12),
  },
  sectionTitle: {
    fontSize: scale(14),
    lineHeight: scale(21),
    color: Theme.colors.textDark,
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '700',
  },
  inputContainer: {
    width: '100%',
    height: scale(49),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    fontSize: 14,
    lineHeight: 21,
    color: Theme.colors.textDark,
    fontFamily: Theme.typography.body.fontFamily,
  },
  inputError: {
    borderColor: '#FB2C36',
  },
  errorText: {
    fontSize: scale(12),
    lineHeight: scale(18),
    color: '#FB2C36',
    fontFamily: Theme.typography.body.fontFamily,
  },
  helperText: {
    fontSize: scale(10),
    lineHeight: scale(14),
    color: Theme.colors.textLight,
    fontFamily: Theme.typography.body.fontFamily,
  },
  bottomSection: {
    backgroundColor: Theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.gray100,
    paddingHorizontal: 16,
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(21),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  continueButton: {
    height: scale(44),
    backgroundColor: Theme.colors.primaryMedium,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scale(8),
    ...Theme.shadows.buttonPrimary,
  },
  continueButtonDisabled: {
    backgroundColor: Theme.colors.gray200,
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5),
    fontWeight: '700',
    textAlign: 'center',
  },
});

