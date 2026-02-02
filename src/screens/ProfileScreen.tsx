/**
 * Profile Screen Component
 * Rider profile screen with personal info, settings, and performance stats
 * Matches Figma design exactly
 */

import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import { Alert, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProfileRow from '../components/ProfileRow';
import Text from '../components/common/Text';
import BankIcon from '../components/icons/BankIcon';
import DocumentIcon from '../components/icons/DocumentIcon';
import DocumentTextIcon from '../components/icons/DocumentTextIcon';
import EditIcon from '../components/icons/EditIcon';
import EmailIcon from '../components/icons/EmailIcon';
import HelpIcon from '../components/icons/HelpIcon';
import LogoutIcon from '../components/icons/LogoutIcon';
import PhoneIcon from '../components/icons/PhoneIcon';
import RupeeIcon from '../components/icons/RupeeIcon';
import StarIcon from '../components/icons/StarIcon';
import BottomTabBar from '../components/layout/BottomTabBar';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { useUser } from '../contexts';
import profileStyles from '../styles/profileStyles';
import { scale, verticalScale } from '../utils/responsive';

export default function ProfileScreen() {
  const router = useRouter();
  const { userData } = useUser();

  // Rider data using context + mock stats
  const riderData = {
    name: userData.name || 'Rider Name',
    riderId: 'RDR2024001',
    rating: 4.8,
    deliveries: 312,
    phone: userData.phoneNumber || '+91 9889899888',
    email: userData.email || 'rider@quickrider.com',
    floatingCash: 2450,
    stats: {
      acceptanceRate: '98.5%',
      onTimeDelivery: '99.2%',
      totalOnlineTime: '128h',
      lifetimeEarnings: '₹21,680',
    },
  };

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleEditProfile = useCallback(() => {
    console.log('Edit Profile');
    router.push('/edit-profile' as any);
  }, [router]);

  const handleMyDocuments = useCallback(() => {
    console.log('My Documents');
    router.push('/my-documents' as any);
  }, [router]);

  const handleBankDetails = useCallback(() => {
    console.log('Bank Details');
    router.push('/payment-details' as any);
  }, [router]);

  const handleFloatingCash = useCallback(() => {
    console.log('Floating Cash');
    router.push('/floating-cash' as any);
  }, [router]);

  const handleHelpSupport = useCallback(() => {
    console.log('Help & Support');
    router.push('/help-support' as any);
  }, [router]);

  const handleTermsConditions = useCallback(() => {
    console.log('Terms & Conditions');
    router.push('/terms-conditions' as any);
  }, [router]);

  const handlePrivacyPolicy = useCallback(() => {
    console.log('Privacy Policy');
    router.push('/privacy-policy' as any);
  }, [router]);

  const handleLogout = useCallback(() => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            console.log('User logged out');
            // Clear user data and navigate to login
            // Note: clearUserData would be called here if needed
            router.replace('/login');
          },
        },
      ],
    );
  }, [router]);

  // Get user initials for fallback avatar
  const userInitials = useMemo(() => {
    const name = riderData.name || 'Rider';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name[0]?.toUpperCase() || 'R';
  }, [riderData.name]);

  return (
    <SafeAreaView style={profileStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <Header
        title="Profile"
        onBack={handleBack}
      />

      <ScrollView
        style={profileStyles.scrollView}
        contentContainerStyle={profileStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Rider Summary Card */}
        <View style={[profileStyles.settingsSection, { paddingTop: verticalScale(20) }]}>
          <View style={profileStyles.riderCard}>
            {/* Top: Avatar + Info */}
            <View style={profileStyles.riderCardTop}>
              <View style={profileStyles.avatar}>
                {userData.profilePhotoUri ? (
                  <Image
                    source={{ uri: userData.profilePhotoUri }}
                    style={profileStyles.avatarImage}
                    contentFit="cover"
                    transition={200}
                  />
                ) : (
                  <View style={profileStyles.avatarFallback}>
                    <Text variant="h3" color={Theme.colors.primaryMedium} style={profileStyles.avatarInitials}>
                      {userInitials}
                    </Text>
                  </View>
                )}
              </View>
              <View style={profileStyles.riderInfo}>
                <Text variant="h3" color={Theme.colors.textDark} style={profileStyles.riderName}>
                  {riderData.name}
                </Text>
                <Text variant="bodySm" color={Theme.colors.textGrey} style={profileStyles.riderId}>
                  Rider ID: {riderData.riderId}
                </Text>
                {/* Stats Pills */}
                <View style={profileStyles.riderStats}>
                  <View style={profileStyles.statPill}>
                    <StarIcon size={scale(12)} color="#FFB800" filled />
                    <Text variant="bodySm" color={Theme.colors.textDark} style={profileStyles.statText}>
                      {riderData.rating}
                    </Text>
                  </View>
                  <View style={profileStyles.statPill}>
                    <Text variant="bodySm" color={Theme.colors.textDark} style={profileStyles.statText}>
                      {riderData.deliveries} deliveries
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Divider */}
            <View style={profileStyles.contactDivider} />

            {/* Contact Info */}
            <View style={profileStyles.contactSection}>
              <View style={profileStyles.contactRow}>
                <PhoneIcon size={scale(16)} color={Theme.colors.primaryMedium} />
                <Text variant="bodySm" color={Theme.colors.textGrey} style={profileStyles.contactText}>
                  {riderData.phone}
                </Text>
              </View>
              <View style={profileStyles.contactRow}>
                <EmailIcon size={scale(16)} color={Theme.colors.primaryMedium} />
                <Text variant="bodySm" color={Theme.colors.textGrey} style={profileStyles.contactText}>
                  {riderData.email}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Settings / Options List */}
        <View style={profileStyles.settingsSection}>
          <ProfileRow
            icon={<EditIcon size={scale(18)} color="#6A7282" />}
            label="Edit Profile"
            onPress={handleEditProfile}
          />

          <ProfileRow
            icon={<DocumentIcon size={scale(18)} color="#6A7282" />}
            label="My Documents"
            onPress={handleMyDocuments}
            rightBadge={
              <View style={profileStyles.verifiedBadge}>
                <Text variant="caption" style={profileStyles.verifiedText}>
                  Verified
                </Text>
              </View>
            }
          />

          <ProfileRow
            icon={<BankIcon size={scale(18)} color="#6A7282" />}
            label="Bank Details"
            onPress={handleBankDetails}
          />

          <ProfileRow
            icon={<RupeeIcon size={scale(18)} color="#6A7282" />}
            label="Floating Cash"
            onPress={handleFloatingCash}
            rightBadge={
              <View style={profileStyles.floatingCashBadge}>
                <Text variant="caption" style={profileStyles.floatingCashText}>
                  ₹{riderData.floatingCash}
                </Text>
              </View>
            }
          />

          <ProfileRow
            icon={<HelpIcon size={scale(18)} color="#6A7282" />}
            label="Help & Support"
            onPress={handleHelpSupport}
          />

          <ProfileRow
            icon={<DocumentTextIcon size={scale(18)} color="#6A7282" />}
            label="Terms & Conditions"
            onPress={handleTermsConditions}
          />

          <ProfileRow
            icon={<DocumentTextIcon size={scale(18)} color="#6A7282" />}
            label="Privacy Policy"
            onPress={handlePrivacyPolicy}
          />
        </View>

        {/* Performance Stats Section */}
        <View style={profileStyles.statsSection}>
          <Text variant="h3" color="#101828" style={profileStyles.statsSectionTitle}>
            Performance Stats
          </Text>
          <View style={profileStyles.statsGrid}>
            <View style={profileStyles.statsRow}>
              <View style={profileStyles.statCard}>
                <Text variant="h2" color="#32C96A" style={profileStyles.statValue}>
                  {riderData.stats.acceptanceRate}
                </Text>
                <Text variant="bodySm" color="#6A7282" style={profileStyles.statLabel}>
                  Acceptance Rate
                </Text>
              </View>
              <View style={profileStyles.statCard}>
                <Text variant="h2" color="#32C96A" style={profileStyles.statValue}>
                  {riderData.stats.onTimeDelivery}
                </Text>
                <Text variant="bodySm" color="#6A7282" style={profileStyles.statLabel}>
                  On-time Delivery
                </Text>
              </View>
            </View>
            <View style={profileStyles.statsRow}>
              <View style={profileStyles.statCard}>
                <Text variant="h2" color="#32C96A" style={profileStyles.statValue}>
                  {riderData.stats.totalOnlineTime}
                </Text>
                <Text variant="bodySm" color="#6A7282" style={profileStyles.statLabel}>
                  Total Online Time
                </Text>
              </View>
              <View style={profileStyles.statCard}>
                <Text variant="h2" color="#32C96A" style={profileStyles.statValue}>
                  {riderData.stats.lifetimeEarnings}
                </Text>
                <Text variant="bodySm" color="#6A7282" style={profileStyles.statLabel}>
                  Lifetime Earnings
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <View style={profileStyles.logoutSection}>
          <TouchableOpacity
            style={profileStyles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <LogoutIcon size={scale(14)} color="#E7000B" />
            <Text variant="bodySm" style={profileStyles.logoutText}>
              Logout
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={profileStyles.footer}>
          <Text variant="bodySm" style={profileStyles.footerText}>
            QuickRider Partner v1.0.0
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Tab Bar */}
      <BottomTabBar />
    </SafeAreaView>
  );
}
