/**
 * Onboarding Tutorial Screen
 * Guides new riders through app features with interactive tutorial
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography, borderRadius } from '../../theme';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import type { IconSymbol } from '../../theme/iconography';
import { makeAccessibleButton } from '../../theme/accessibility';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ONBOARDING_STORAGE_KEY = '@rider_app_onboarding_completed';

interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  icon: string;
  illustration?: string;
}

const onboardingSlides: OnboardingSlide[] = [
  {
    id: 'overview',
    title: 'Welcome to Rider App!',
    description: 'Manage your deliveries, track earnings, and grow your business all in one place.',
    icon: 'dashboard',
  },
  {
    id: 'orders',
    title: 'Accept Orders Quickly',
    description: 'You have 30 seconds to accept or reject new orders. Swipe or tap to decide quickly.',
    icon: 'orders',
  },
  {
    id: 'navigation',
    title: 'Turn-by-Turn Navigation',
    description: 'Get voice-guided directions to delivery locations. Tap the voice icon to toggle guidance.',
    icon: 'navigation',
  },
  {
    id: 'earnings',
    title: 'Track Your Earnings',
    description: 'Monitor your daily, weekly, and monthly earnings. Request instant payouts anytime.',
    icon: 'wallet',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
  onSkip,
}) => {
  const { colors } = useTheme();
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentSlide < onboardingSlides.length - 1) {
      const nextSlide = currentSlide + 1;
      setCurrentSlide(nextSlide);
      scrollViewRef.current?.scrollTo({
        x: nextSlide * SCREEN_WIDTH,
        animated: true,
      });
      
      Animated.spring(slideAnim, {
        toValue: nextSlide,
        useNativeDriver: true,
        friction: 5,
        tension: 120,
      }).start();
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      const prevSlide = currentSlide - 1;
      setCurrentSlide(prevSlide);
      scrollViewRef.current?.scrollTo({
        x: prevSlide * SCREEN_WIDTH,
        animated: true,
      });
      
      Animated.spring(slideAnim, {
        toValue: prevSlide,
        useNativeDriver: true,
        friction: 5,
        tension: 120,
      }).start();
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    if (onSkip) {
      onSkip();
    } else {
      onComplete();
    }
  };

  const handleComplete = async () => {
    await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    onComplete();
  };

  const currentSlideData = onboardingSlides[currentSlide];
  const isLastSlide = currentSlide === onboardingSlides.length - 1;
  const isFirstSlide = currentSlide === 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Skip button */}
      <View style={styles.header}>
        <Pressable
          onPress={handleSkip}
          style={styles.skipButton}
          {...makeAccessibleButton('Skip onboarding', 'Skip the tutorial and go to the app')}
        >
          <Text style={[styles.skipText, { color: colors.text.secondary }]} allowFontScaling={true}>
            Skip
          </Text>
        </Pressable>
      </View>

      {/* Slides */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        style={styles.scrollView}
      >
        {onboardingSlides.map((slide, index) => (
          <View
            key={slide.id}
            style={[styles.slide, { width: SCREEN_WIDTH, backgroundColor: colors.background.secondary }]}
          >
            <View style={styles.slideContent}>
              {/* Icon */}
              <View style={[styles.iconContainer, { backgroundColor: colors.primary[100] }]}>
                <Icon
                  name={slide.icon as IconSymbol}
                  size="xxl"
                  color={colors.primary[600]}
                />
              </View>

              {/* Title */}
              <Text style={[styles.title, { color: colors.text.primary }]} allowFontScaling={true}>
                {slide.title}
              </Text>

              {/* Description */}
              <Text style={[styles.description, { color: colors.text.secondary }]} allowFontScaling={true}>
                {slide.description}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Pagination dots */}
      <View style={styles.pagination}>
        {onboardingSlides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              {
                backgroundColor:
                  index === currentSlide ? colors.primary[600] : colors.border.light,
              },
            ]}
          />
        ))}
      </View>

      {/* Navigation buttons */}
      <View style={styles.buttons}>
        {!isFirstSlide && (
          <Button
            title="Previous"
            onPress={handlePrevious}
            variant="outline"
            style={styles.button}
            accessibilityLabel="Go to previous slide"
            accessibilityHint="Double tap to go back to the previous tutorial screen"
          />
        )}
        <Button
          title={isLastSlide ? 'Get Started' : 'Next'}
          onPress={handleNext}
          variant="primary"
          style={[styles.button, isFirstSlide && styles.buttonFull]}
          accessibilityLabel={isLastSlide ? 'Complete onboarding' : 'Go to next slide'}
          accessibilityHint={isLastSlide ? 'Double tap to finish the tutorial and start using the app' : 'Double tap to continue to the next tutorial screen'}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.md,
    alignItems: 'flex-end',
  },
  skipButton: {
    padding: spacing.sm,
  },
  skipText: {
    ...typography.body,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slideContent: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    maxWidth: 400,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h2,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  description: {
    ...typography.body,
    textAlign: 'center',
    lineHeight: 24,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
  },
  buttons: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
  },
  buttonFull: {
    flex: 1,
  },
});

/**
 * Check if onboarding has been completed
 */
export async function isOnboardingCompleted(): Promise<boolean> {
  try {
    const completed = await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY);
    return completed === 'true';
  } catch (error) {
    console.error('Failed to check onboarding status:', error);
    return false;
  }
}

/**
 * Reset onboarding (useful for testing)
 */
export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ONBOARDING_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to reset onboarding:', error);
  }
}

