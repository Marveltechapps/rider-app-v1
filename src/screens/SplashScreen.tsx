/**
 * Splash Screen Component
 * Mobile splash screen matching Figma design
 * 
 * @component
 * @example
 * <SplashScreen />
 */

import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Text from '../components/common/Text';
import LightningIcon from '../components/icons/LightningIcon';
import ParcelIcon from '../components/icons/ParcelIcon';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    // Auto-navigate to login after 2 seconds
    const timer = setTimeout(() => {
      router.replace('/login');
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  const handlePress = () => {
    // Allow manual navigation on tap
    router.replace('/login');
  };

  return (
    <TouchableOpacity
      style={styles.touchableContainer}
      activeOpacity={1}
      onPress={handlePress}
    >
      <View style={styles.container}>
      {/* Background decorative circles */}
      <View style={styles.circleContainer}>
        {/* Top-left circle */}
        <View style={[styles.decorativeCircle, styles.circleTopLeft]} />
        {/* Bottom-right circle */}
        <View style={[styles.decorativeCircle, styles.circleBottomRight]} />
      </View>

      {/* Center content */}
      <View style={styles.centerContent}>
        {/* Glow effect container */}
        <View style={styles.glowContainer}>
          {/* Radial glow background */}
          <View style={styles.glowBackground} />
          
          {/* App icon container */}
          <View style={styles.iconContainer}>
            {/* App icon background */}
            <View style={styles.iconBackground}>
              {/* Parcel icon */}
              <ParcelIcon size={scale(48)} color="#FFFFFF" />
            </View>
            
            {/* Badge with lightning */}
            <View style={styles.badge}>
              <LightningIcon size={scale(16)} color={Theme.colors.primaryMedium} />
            </View>
          </View>
        </View>

        {/* App name */}
        <Text variant="splashTitle" style={styles.appName}>QuickRider</Text>

        {/* Subtitle */}
        <Text variant="splashSubtitle" color={Theme.colors.primaryDark} style={styles.subtitle}>DELIVERY PARTNER</Text>
      </View>

      {/* Bottom caption */}
      <View style={styles.captionContainer}>
        <Text variant="splashCaption" color={Theme.colors.textTertiary} style={styles.caption}>Earn on every delivery</Text>
      </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchableContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  circleContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  decorativeCircle: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: Theme.colors.primaryMedium,
    opacity: 0.1,
    borderRadius: 9999,
  },
  circleTopLeft: {
    width: scale(112),
    height: scale(112),
    left: scale(35),
    top: scale(70),
  },
  circleBottomRight: {
    width: scale(168),
    height: scale(168),
    right: scale(35),
    bottom: scale(112),
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.md,
  },
  glowContainer: {
    width: scale(118),
    height: scale(118),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(40),
  },
  glowBackground: {
    position: 'absolute',
    width: scale(118),
    height: scale(118),
    borderRadius: scale(59),
    backgroundColor: Theme.colors.primaryLight,
    opacity: 0.6,
  },
  iconContainer: {
    width: scale(98),
    height: scale(98),
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBackground: {
    width: scale(98),
    height: scale(98),
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.borderRadius['3xl'],
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: scale(-7),
    right: scale(-7),
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: Theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.small,
  },
  appName: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(8),
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  captionContainer: {
    position: 'absolute',
    bottom: verticalScale(40),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  caption: {
    textAlign: 'center',
  },
});

