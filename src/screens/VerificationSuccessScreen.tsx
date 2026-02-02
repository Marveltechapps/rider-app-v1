/**
 * Verification Success Screen Component
 * Success screen after document verification matching Figma design
 * 
 * @component
 * @example
 * <VerificationSuccessScreen />
 */

import { useRouter } from 'expo-router';
import React from 'react';
import {
    Dimensions,
    StyleSheet,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/common/Button';
import Text from '../components/common/Text';
import ArrowRightIcon from '../components/icons/ArrowRightIcon';
import CheckmarkIcon from '../components/icons/CheckmarkIcon';
import CheckmarkSmallIcon from '../components/icons/CheckmarkSmallIcon';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function VerificationSuccessScreen() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  const handleStartTraining = () => {
    // Navigate to training & kit screen
    router.push('/training-kit');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        {/* Header */}
        <Header
          title="Verification"
          subtitle="Verifying your documents"
          onBack={handleBack}
        />

        {/* Main Content */}
        <View style={styles.content}>
          {/* Centered Content Container */}
          <View style={styles.centeredContent}>
            {/* Success Checkmark Icon */}
            <View style={styles.checkmarkContainer}>
              <View style={styles.checkmarkCircle}>
                <CheckmarkIcon size={scale(42)} color="#FFFFFF" />
              </View>
            </View>

            {/* Title */}
            <Text variant="loginTitle" color={Theme.colors.textDark} style={styles.title}>
              You're Verified!
            </Text>

            {/* Subtitle */}
            <Text variant="loginSubtitle" color={Theme.colors.textGrey} style={styles.subtitle}>
              Your documents have been successfully verified. You are now ready to proceed to training.
            </Text>

            {/* Success Card */}
            <View style={styles.successCard}>
              {/* Checkmark Icon */}
              <View style={styles.successCardIcon}>
                <View style={styles.successCardIconBackground}>
                  <CheckmarkSmallIcon size={scale(17.5)} color="#00A63E" />
                </View>
              </View>

              {/* Text Content */}
              <View style={styles.successCardContent}>
                <Text variant="loginInfo" color={Theme.colors.textDark} style={styles.successCardTitle}>
                  Background Check Cleared
                </Text>
                <Text variant="loginInfo" color={Theme.colors.textGrey} style={styles.successCardSubtitle}>
                  Safe to onboard
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          <Button
            title="Start Training"
            onPress={handleStartTraining}
            variant="primary"
            size="medium"
            icon={<ArrowRightIcon size={scale(14)} color={Theme.colors.white} />}
            iconPosition="right"
            style={styles.startTrainingButton}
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
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: scale(61), // Figma: x: 61
    paddingTop: verticalScale(150), // Figma: y: 305.75 from top
  },
  centeredContent: {
    width: scale(280), // Figma: width: 280
    alignItems: 'center',
  },
  checkmarkContainer: {
    width: scale(84),
    height: scale(84),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(21), // Gap to title (105 - 84 = 21px)
  },
  checkmarkCircle: {
    width: scale(84),
    height: scale(84),
    borderRadius: scale(42),
    backgroundColor: Theme.colors.primaryMedium, // #32C96A
    justifyContent: 'center',
    alignItems: 'center',
    // Shadow: 0px 8px 10px -6px rgba(50, 201, 106, 0.3), 0px 20px 25px -5px rgba(50, 201, 106, 0.3)
    shadowColor: Theme.colors.primaryMedium,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 12,
  },
  title: {
    marginBottom: verticalScale(7), // Gap to subtitle (140 - 105 - 28 = 7px)
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: verticalScale(28), // Gap to success card (231 - 140 - 63 = 28px)
    width: '100%',
  },
  successCard: {
    width: '100%',
    height: scale(65),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#DCFCE7', // Exact Figma color
    borderRadius: scale(14),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(14), // Figma: gap: 14px
    paddingLeft: scale(14), // Figma: padding: 0px 0px 0px 14px
    paddingRight: scale(14),
    // Shadow: 0px 1px 2px -1px rgba(0, 0, 0, 0.1), 0px 1px 3px 0px rgba(0, 0, 0, 0.1)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  successCardIcon: {
    width: scale(35),
    height: scale(35),
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCardIconBackground: {
    width: scale(35),
    height: scale(35),
    borderRadius: scale(17.5),
    backgroundColor: '#F0FDF4', // Exact Figma color
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCardContent: {
    flex: 1,
    gap: 0,
  },
  successCardTitle: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5), // 12.25 * 1.4285714285714286
    fontWeight: '700',
    color: Theme.colors.textDark,
    marginBottom: scale(0),
  },
  successCardSubtitle: {
    fontSize: scale(10.5),
    lineHeight: scale(14), // 10.5 * 1.3333333333333333
    fontWeight: '400',
    color: Theme.colors.textGrey,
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
  startTrainingButton: {
    backgroundColor: Theme.colors.primaryMedium, // #32C96A
    // Shadow: 0px 4px 6px -4px rgba(50, 201, 106, 0.2), 0px 10px 15px -3px rgba(50, 201, 106, 0.2)
    shadowColor: Theme.colors.primaryMedium,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
});

