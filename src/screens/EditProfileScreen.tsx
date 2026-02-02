/**
 * Edit Profile Screen Component
 * Allows users to edit their profile information with photo upload
 * Matches Figma design exactly
 */

import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LabeledInput from '../components/common/LabeledInput';
import Text from '../components/common/Text';
import CheckmarkSmallIcon from '../components/icons/CheckmarkSmallIcon';
import EmailIcon from '../components/icons/EmailIcon';
import PhoneIcon from '../components/icons/PhoneIcon';
import UserIcon from '../components/icons/UserIcon';
import Header from '../components/layout/Header';
import { useUser } from '../contexts';
import editProfileStyles from '../styles/editProfileStyles';
import { Profile } from '../types/profile';
import { scale } from '../utils/responsive';

export default function EditProfileScreen() {
  const router = useRouter();
  const { userData, updateUserData } = useUser();

  // Initialize profile from userData - this ensures existing data from login flow is shown
  const [profile, setProfile] = useState<Profile>(() => ({
    fullName: userData.name || '',
    phoneNumber: userData.phoneNumber || '',
    email: userData.email || '',
    avatarUri: userData.profilePhotoUri || null,
  }));
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  // Update profile when userData changes - ensures existing data from login flow is displayed
  useEffect(() => {
    setProfile({
      fullName: userData.name || '',
      phoneNumber: userData.phoneNumber || '',
      email: userData.email || '',
      avatarUri: userData.profilePhotoUri || null,
    });
  }, [userData.name, userData.phoneNumber, userData.email, userData.profilePhotoUri]);

  const handleTakePhoto = useCallback(async () => {
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to take a photo.');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfile((prev) => ({ ...prev, avatarUri: result.assets[0].uri }));
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    }
  }, []);

  const handleSelectFromGallery = useCallback(async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need camera roll permissions to change your photo.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfile((prev) => ({ ...prev, avatarUri: result.assets[0].uri }));
      }
    } catch (error) {
      console.error('Error selecting photo:', error);
      Alert.alert('Error', 'Failed to select photo. Please try again.');
    }
  }, []);

  const handleUploadPhoto = useCallback(() => {
    Alert.alert(
      'Upload Photo',
      'Choose an option',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: handleTakePhoto },
        { text: 'Choose from Gallery', onPress: handleSelectFromGallery },
      ]
    );
  }, [handleTakePhoto, handleSelectFromGallery]);

  const validate = useCallback(() => {
    const newErrors: { [key: string]: string } = {};

    if (!profile.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!profile.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    }

    if (!profile.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!profile.email.includes('@')) {
      newErrors.email = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [profile]);

  const hasChanges = useCallback(() => {
    return (
      profile.fullName !== (userData.name || '') ||
      profile.phoneNumber !== (userData.phoneNumber || '') ||
      profile.email !== (userData.email || '') ||
      profile.avatarUri !== (userData.profilePhotoUri || null)
    );
  }, [profile, userData]);

  const handleSave = useCallback(async () => {
    if (!validate() || !hasChanges()) {
      return;
    }

    setIsSaving(true);

    // Update user data in context
    updateUserData({
      name: profile.fullName,
      phoneNumber: profile.phoneNumber,
      email: profile.email,
      profilePhotoUri: profile.avatarUri || null,
    });

    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      // Navigate to success screen
      router.push({
        pathname: '/profile-update-success',
        params: {
          fullName: profile.fullName,
          phoneNumber: profile.phoneNumber,
          email: profile.email,
          avatarUri: profile.avatarUri || '',
        },
      } as any);
    }, 1500);
  }, [validate, hasChanges, profile, router, updateUserData]);

  const isButtonDisabled = !hasChanges() || Object.keys(errors).length > 0 || isSaving;

  return (
    <SafeAreaView style={editProfileStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <Header
        title="Edit Profile"
        subtitle="Update your profile information"
        onBack={() => router.back()}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={editProfileStyles.keyboardView}
      >
        <ScrollView
          style={editProfileStyles.scrollView}
          contentContainerStyle={editProfileStyles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Profile Photo Section */}
          <View style={editProfileStyles.photoSection}>
            <View style={editProfileStyles.photoContainer}>
              {profile.avatarUri ? (
                <Image
                  source={{ uri: profile.avatarUri }}
                  style={editProfileStyles.profileImage}
                  contentFit="cover"
                  transition={200}
                />
              ) : (
                <View style={editProfileStyles.photoPlaceholder}>
                  <UserIcon size={scale(42)} color="#32C96A" />
                </View>
              )}
            </View>
            <TouchableOpacity
              style={editProfileStyles.uploadButton}
              onPress={handleUploadPhoto}
              activeOpacity={0.8}
            >
              <Text variant="bodySm" style={editProfileStyles.uploadButtonText}>
                Upload Photo
              </Text>
            </TouchableOpacity>
            <Text variant="bodySm" color="#6A7282" style={editProfileStyles.photoLabel}>
              Change Profile Photo
            </Text>
          </View>

          {/* Form Fields */}
          <View style={editProfileStyles.formContainer}>
            <LabeledInput
              label="Full Name"
              value={profile.fullName}
              placeholder="Enter your full name"
              onChangeText={(text) => {
                setProfile((prev) => ({ ...prev, fullName: text }));
                if (errors.fullName) {
                  setErrors((prev) => ({ ...prev, fullName: '' }));
                }
              }}
              LeftIcon={<UserIcon size={scale(17.5)} color="#6B7280" />}
              error={errors.fullName}
              autoCapitalize="words"
            />

            <LabeledInput
              label="Phone Number"
              value={profile.phoneNumber}
              placeholder="Enter your phone number"
              onChangeText={(text) => {
                setProfile((prev) => ({ ...prev, phoneNumber: text }));
                if (errors.phoneNumber) {
                  setErrors((prev) => ({ ...prev, phoneNumber: '' }));
                }
              }}
              LeftIcon={<PhoneIcon size={scale(17.5)} color="#6B7280" />}
              error={errors.phoneNumber}
              keyboardType="phone-pad"
            />

            <LabeledInput
              label="Email Address"
              value={profile.email}
              placeholder="Enter your email"
              onChangeText={(text) => {
                setProfile((prev) => ({ ...prev, email: text }));
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: '' }));
                }
              }}
              LeftIcon={<EmailIcon size={scale(17.5)} color="#6B7280" />}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            {/* Save Button */}
            <TouchableOpacity
              style={[
                editProfileStyles.saveButton,
                isButtonDisabled && editProfileStyles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={isButtonDisabled}
              activeOpacity={0.8}
            >
              <CheckmarkSmallIcon size={scale(14)} color="#FFFFFF" />
              <Text variant="h3" style={editProfileStyles.saveButtonText}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

