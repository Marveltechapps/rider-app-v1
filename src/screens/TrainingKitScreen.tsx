/**
 * Training & Kit Screen Component
 * Pixel-perfect onboarding screen matching Figma design exactly
 * 
 * @component
 * @example
 * <TrainingKitScreen />
 */

import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/common/Button';
import Text from '../components/common/Text';
import ChecklistItem from '../components/features/ChecklistItem';
import InfoBanner from '../components/features/InfoBanner';
import StatusPill from '../components/features/StatusPill';
import TrainingCard from '../components/features/TrainingCard';
import ArrowRightWhiteIcon from '../components/icons/ArrowRightWhiteIcon';
import DeliveryBagIcon from '../components/icons/DeliveryBagIcon';
import IDCardIcon from '../components/icons/IDCardIcon';
import KitCheckmarkIcon from '../components/icons/KitCheckmarkIcon';
import TShirtIcon from '../components/icons/TShirtIcon';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

interface KitItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  checked: boolean;
}

export default function TrainingKitScreen() {
  const router = useRouter();
  const [trainingCompleted, setTrainingCompleted] = useState(false);
  const [videoWatched, setVideoWatched] = useState(false); // Track if full video is watched
  const [kitItems, setKitItems] = useState<KitItem[]>([
    {
      id: 'tshirts',
      label: '2 T-Shirts',
      icon: <TShirtIcon size={scale(28)} color="#4A5565" />,
      checked: false,
    },
    {
      id: 'bag',
      label: 'Delivery Bag',
      icon: <DeliveryBagIcon size={scale(28)} color="#4A5565" />,
      checked: false,
    },
    {
      id: 'idcard',
      label: 'ID Card',
      icon: <IDCardIcon size={scale(28)} color="#4A5565" />,
      checked: false,
    },
  ]);

  const handleBack = () => {
    router.back();
  };

  const handleTrainingPress = () => {
    if (!trainingCompleted) {
      // Simulate video playback - in real app, this would open video player
      // After video ends completely, mark as completed
      console.log('Starting video training...');
      
      // Simulate video completion after 3 seconds (in real app, track actual video completion)
      setTimeout(() => {
        setTrainingCompleted(true);
        setVideoWatched(true);
        console.log('Video training completed');
      }, 3000);
    } else {
      // Re-watch training
      console.log('Re-watch training');
    }
  };

  const handleToggleItem = (id: string) => {
    // Only allow toggling if video is watched
    if (!videoWatched) {
      return;
    }
    
    setKitItems(prev =>
      prev.map(item => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleCompleteOnboarding = () => {
    // Navigate to home screen after completing onboarding
    router.replace('/home');
  };

  const allItemsChecked = kitItems.every(item => item.checked);
  const canCompleteOnboarding = trainingCompleted && videoWatched && allItemsChecked;
  const showBanner = allItemsChecked && videoWatched;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        {/* Header */}
        <Header
          title="Training & Kit"
          subtitle="Get ready to start delivering"
          onBack={handleBack}
        />

        {/* Scrollable Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Section 1: Rider Training */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text variant="loginButton" color={Theme.colors.textDark} style={styles.sectionTitle}>
                Rider Training
              </Text>
              {trainingCompleted && <StatusPill />}
            </View>

            {/* Training Card */}
            <TrainingCard
              completed={trainingCompleted}
              onPress={handleTrainingPress}
            />
          </View>

          {/* Section 2: Collect Rider Kit */}
          <View style={styles.section}>
            <View style={styles.kitCard}>
              {/* Header with Icon */}
              <View style={styles.kitCardHeader}>
                <View style={styles.kitIconContainer}>
                  <KitCheckmarkIcon size={scale(35)} />
                </View>
                <View style={styles.kitCardHeaderText}>
                  <Text variant="loginButton" color={Theme.colors.textDark} style={styles.kitCardTitle}>
                    Collect Rider Kit
                  </Text>
                  <View style={styles.kitCardDescription}>
                    <Text variant="loginInfo" color={Theme.colors.textGrey} style={styles.kitCardText}>
                      Please collect your assets from{' '}
                      <Text variant="loginInfo" color={Theme.colors.textGrey} style={styles.kitCardBold}>
                        Koramangala Hub
                      </Text>
                      {' '}to start delivering.
                    </Text>
                  </View>
                </View>
              </View>

              {/* Checklist Items */}
              <View style={styles.checklistContainer}>
                {kitItems.map((item) => (
                  <ChecklistItem
                    key={item.id}
                    icon={item.icon}
                    label={item.label}
                    checked={item.checked}
                    onToggle={() => handleToggleItem(item.id)}
                    disabled={!videoWatched}
                  />
                ))}
              </View>
              
              {/* Helper text when video not watched */}
              {!videoWatched && (
                <Text style={styles.helperText}>
                  Complete the training video above to unlock kit collection
                </Text>
              )}
            </View>

            {/* Info Banner (shown when all items checked) */}
            {showBanner ? (
              <View style={styles.infoBannerContainer}>
                <InfoBanner message="Assets Verified! You are ready to start." />
              </View>
            ) : null}
          </View>
        </ScrollView>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          <Button
            title="Complete Onboarding"
            onPress={handleCompleteOnboarding}
            variant="primary"
            size="medium"
            disabled={!canCompleteOnboarding}
            icon={<ArrowRightWhiteIcon size={scale(14)} />}
            iconPosition="right"
            style={
              !canCompleteOnboarding ? styles.completeButtonDisabled : styles.completeButton
            }
          />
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(21),
    paddingBottom: verticalScale(21),
    gap: verticalScale(21), // Figma: gap: 21px
  },
  section: {
    width: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(10.5), // Gap to card
  },
  sectionTitle: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5), // 15.75 * 1.5555555555555556
    fontWeight: '700',
  },
  kitCard: {
    width: '100%',
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB', // Exact Figma color
    borderRadius: scale(8),
    padding: scale(20),
    paddingVertical: scale(20),
    paddingHorizontal: scale(12),
    gap: verticalScale(12), // Figma: gap: 12px
    // Shadow: 0px 1px 2px -1px rgba(0, 0, 0, 0.1), 0px 1px 3px 0px rgba(0, 0, 0, 0.1)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  kitCardHeader: {
    flexDirection: 'row',
    gap: scale(8), // Figma: gap: 8px
    marginBottom: verticalScale(7), // Gap to checklist
  },
  kitIconContainer: {
    width: scale(35),
    height: scale(35),
    justifyContent: 'center',
    alignItems: 'center',
  },
  kitCardHeaderText: {
    flex: 1,
    gap: scale(3.5), // Figma: gap: 3.5px
  },
  kitCardTitle: {
    fontSize: scale(15.75),
    lineHeight: scale(23.63), // 15.75 * 1.5
    fontWeight: '700',
    color: Theme.colors.textDark,
  },
  kitCardDescription: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  kitCardText: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5), // 12.25 * 1.4285714285714286
    fontWeight: '400',
    color: Theme.colors.textGrey,
  },
  kitCardBold: {
    fontWeight: '700',
  },
  checklistContainer: {
    gap: verticalScale(8), // Figma: gap: 10.5px
    paddingTop: scale(7), // Figma: padding: 7px 0px 0px
  },
  infoBannerContainer: {
    marginTop: verticalScale(26), // Figma: margin: 8px 0px 0px
  },
  bottomSection: {
    backgroundColor: Theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6', // Exact Figma color
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(21),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 8,
  },
  completeButton: {
    backgroundColor: Theme.colors.primaryMedium, // #32C96A
    // Shadow: 0px 4px 6px -4px rgba(50, 201, 106, 0.2), 0px 10px 15px -3px rgba(50, 201, 106, 0.2)
    shadowColor: Theme.colors.primaryMedium,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  completeButtonDisabled: {
    backgroundColor: '#E5E7EB', // Exact Figma disabled color
    opacity: 0.5,
  },
  helperText: {
    fontSize: scale(12),
    lineHeight: scale(18),
    color: Theme.colors.textLight,
    fontFamily: Theme.typography.body.fontFamily,
    textAlign: 'center',
    marginTop: verticalScale(8),
  },
});
