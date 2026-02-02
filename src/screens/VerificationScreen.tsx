/**
 * Verification Screen Component
 * Document verification process screen matching Figma design
 * 
 * @component
 * @example
 * <VerificationScreen />
 */

import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/common/Button';
import Text from '../components/common/Text';
import ArrowRightIcon from '../components/icons/ArrowRightIcon';
import CheckCircleIcon from '../components/icons/CheckCircleIcon';
import LoadingSpinnerIcon from '../components/icons/LoadingSpinnerIcon';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DocumentCardProps {
  label: string;
  verified: boolean;
  verifying: boolean;
}

function DocumentCard({ label, verified, verifying }: DocumentCardProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (verified) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [verified, fadeAnim]);

  return (
    <View style={styles.documentCard}>
      <Text variant="loginInfo" color="#4A5565" style={styles.documentLabel}>
        {label}
      </Text>
      {verified ? (
        <Animated.View style={{ opacity: fadeAnim }}>
          <CheckCircleIcon size={scale(27.31)} color={Theme.colors.primaryMedium} />
        </Animated.View>
      ) : verifying ? (
        <ActivityIndicator 
          size="small" 
          color={Theme.colors.primaryMedium} 
          style={styles.loadingIndicator}
        />
      ) : (
        <View style={styles.placeholderIcon} />
      )}
    </View>
  );
}

export default function VerificationScreen() {
  const router = useRouter();
  const spinValue = useRef(new Animated.Value(0)).current;
  const [documents, setDocuments] = useState([
    { label: 'Aadhar Card', verified: false, verifying: true },
    { label: 'PAN Card', verified: false, verifying: false },
    { label: 'Driving License', verified: false, verifying: false },
  ]);
  const [allVerified, setAllVerified] = useState(false);

  useEffect(() => {
    // Animate loading spinner
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    spinAnimation.start();

    return () => spinAnimation.stop();
  }, [spinValue]);

  useEffect(() => {
    // Progressive verification flow
    const verifyDocuments = async () => {
      // Verify Aadhar Card after 1 second
      setTimeout(() => {
        setDocuments(prev => prev.map((doc, index) => 
          index === 0 ? { ...doc, verified: true, verifying: false } : doc
        ));
        
        // Start verifying PAN Card
        setTimeout(() => {
          setDocuments(prev => prev.map((doc, index) => 
            index === 1 ? { ...doc, verifying: true } : doc
          ));
        }, 500);
      }, 1000);

      // Verify PAN Card after 2.5 seconds
      setTimeout(() => {
        setDocuments(prev => prev.map((doc, index) => 
          index === 1 ? { ...doc, verified: true, verifying: false } : doc
        ));
        
        // Start verifying Driving License
        setTimeout(() => {
          setDocuments(prev => prev.map((doc, index) => 
            index === 2 ? { ...doc, verifying: true } : doc
          ));
        }, 500);
      }, 2500);

      // Verify Driving License after 4 seconds
      setTimeout(() => {
        setDocuments(prev => prev.map((doc, index) => 
          index === 2 ? { ...doc, verified: true, verifying: false } : doc
        ));
        
        // Navigate to success screen after all verified
        setTimeout(() => {
          setAllVerified(true);
          router.push('/verification-success');
        }, 500);
      }, 4000);
    };

    verifyDocuments();
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleBack = () => {
    router.back();
  };

  const handleStartTraining = () => {
    if (allVerified) {
      // Navigate to verification success screen
      router.push('/verification-success');
    }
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
            {/* Loading Spinner - Positioned at top of container */}
            <View style={styles.spinnerContainer}>
              {/* Outer glow circle (168x168, centered behind spinner) */}
              <View style={styles.glowCircle} />
              
              {/* Loading Spinner */}
              <Animated.View
                style={[
                  styles.spinnerWrapper,
                  { transform: [{ rotate: spin }] },
                ]}
              >
                <LoadingSpinnerIcon size={scale(68.28)} color={Theme.colors.primaryMedium} />
              </Animated.View>
            </View>

            {/* Title */}
            <Text variant="loginTitle" color={Theme.colors.textDark} style={styles.title}>
              Verifying Details
            </Text>

            {/* Subtitle */}
            <Text variant="loginSubtitle" color={Theme.colors.textGrey} style={styles.subtitle}>
              We are checking your documents. This will just take a moment...
            </Text>

            {/* Document Status Cards */}
            <View style={styles.documentCardsContainer}>
              {documents.map((doc, index) => (
                <DocumentCard
                  key={index}
                  label={doc.label}
                  verified={doc.verified}
                  verifying={doc.verifying}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          <Button
            title="Start Training"
            onPress={handleStartTraining}
            variant="secondary"
            size="medium"
            disabled={!allVerified}
            icon={<ArrowRightIcon size={scale(14)} color={allVerified ? Theme.colors.white : Theme.colors.textLight} />}
            iconPosition="right"
            style={
              allVerified ? styles.startTrainingButtonEnabled : styles.startTrainingButton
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
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: scale(76), // Figma: x: 76
    paddingTop: verticalScale(160), // Figma: y: 274 from top
  },
  centeredContent: {
    width: scale(250), // Figma: width: 250
    alignItems: 'center',
    position: 'relative',
  },
  spinnerContainer: {
    position: 'absolute',
    top: 0, // Figma: y: 0 relative to container
    left: scale(83), // Figma: x: 83 relative to container (centered: (250-84)/2 = 83)
    width: scale(84),
    height: scale(84),
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowCircle: {
    position: 'absolute',
    width: scale(168),
    height: scale(168),
    borderRadius: scale(84),
    backgroundColor: 'rgba(50, 201, 106, 0.2)', // Figma: rgba(50, 201, 106, 0.2)
    opacity: 0, // Figma shows opacity: 0
    top: scale(-42), // Center the 168px circle behind 84px spinner
    left: scale(-42),
  },
  spinnerWrapper: {
    width: scale(84),
    height: scale(84),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.colors.white,
    borderRadius: scale(42),
    borderWidth: 4,
    borderColor: 'rgba(50, 201, 106, 0.1)', // Figma: rgba(50, 201, 106, 0.1)
    ...Theme.shadows.medium,
  },
  title: {
    marginTop: verticalScale(20), // Figma: y: 112 relative to container
    marginBottom: verticalScale(7), // Gap to subtitle (147 - 112 - 28 = 7px)
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: verticalScale(28), // Gap to document cards (217 - 147 - 42 = 28px)
    width: '100%',
  },
  documentCardsContainer: {
    width: '100%',
    gap: verticalScale(10.5), // Figma: gap: 10.5px
    marginTop: verticalScale(217), // Figma: y: 217 relative to container
  },
  documentCard: {
    width: '100%',
    height: scale(44), // Approximate height based on padding
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#F3F4F6', // Exact Figma color
    borderRadius: scale(12.75), // Figma: 12.75px
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(10.5),
    paddingVertical: scale(13.25), // Calculated to center content
  },
  documentLabel: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5), // 12.25 * 1.4285714285714286
    color: '#4A5565', // Exact Figma color
  },
  loadingIndicator: {
    width: scale(27.31),
    height: scale(27.31),
  },
  placeholderIcon: {
    width: scale(27.31),
    height: scale(27.31),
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
    backgroundColor: '#E5E7EB', // Exact Figma disabled button color
    opacity: 0.5, // Figma: opacity: 0.5
  },
  startTrainingButtonEnabled: {
    backgroundColor: Theme.colors.primaryMedium, // Enabled button color
    opacity: 1,
  },
});

