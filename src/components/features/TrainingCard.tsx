/**
 * Training Card Component
 * Video training card with play button or completed state
 * 
 * @component
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Theme } from '../../constants/Theme';
import { scale, verticalScale } from '../../utils/responsive';
import Text from '../common/Text';
import PlayIcon from '../icons/PlayIcon';
import CheckmarkLargeWhiteIcon from '../icons/CheckmarkLargeWhiteIcon';

interface TrainingCardProps {
  completed?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export default function TrainingCard({
  completed = false,
  onPress,
  style,
}: TrainingCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={onPress}
      activeOpacity={0.8}
      accessible={true}
      accessibilityLabel={completed ? 'Training Complete, tap to re-watch' : 'Delivery Partner Basics training video'}
      accessibilityRole="button"
    >
      {/* Video Background/Overlay */}
      <View style={styles.videoContainer}>
        <View style={[styles.videoOverlay, completed && styles.videoOverlayCompleted]} />
        
        {completed ? (
          /* Completed State: Checkmark with text */
          <View style={styles.completedContent}>
            <CheckmarkLargeWhiteIcon size={scale(42)} />
            <Text variant="loginSubtitle" color={Theme.colors.white} style={styles.completedTitle}>
              Training Complete
            </Text>
            <Text variant="loginInfo" color="#D1D5DC" style={styles.completedSubtitle}>
              Tap to re-watch
            </Text>
          </View>
        ) : (
          /* Default State: Play Button */
          <View style={styles.playButtonContainer}>
            <View style={styles.playButtonCircle}>
              <PlayIcon size={scale(17.5)} color="#32C96A" />
            </View>
          </View>
        )}
      </View>

      {/* Video Info (shown in default state) */}
      {!completed && (
        <View style={styles.videoInfo}>
          <Text variant="loginInfo" color={Theme.colors.white} style={styles.videoTitle}>
            Delivery Partner Basics
          </Text>
          <Text variant="loginInfo" color="rgba(255, 255, 255, 0.8)" style={styles.videoDuration}>
            Duration: 5 mins
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: scale(202.5), // Figma: height: 202.5
    backgroundColor: Theme.colors.textDark, // Dark card
    borderRadius: scale(14),
    overflow: 'hidden',
    // Shadow: 0px 4px 6px -4px rgba(0, 0, 0, 0.1), 0px 10px 15px -3px rgba(0, 0, 0, 0.1)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 6,
  },
  videoContainer: {
    width: '100%',
    height: scale(202.5),
    position: 'relative',
  },
  videoOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Default overlay
  },
  videoOverlayCompleted: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Darker when completed
  },
  playButtonContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonCircle: {
    width: scale(49),
    height: scale(49),
    borderRadius: scale(24.5),
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // Figma: rgba(255, 255, 255, 0.2)
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: scale(3.5), // Slight offset for play icon
  },
  completedContent: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: verticalScale(7), // Figma: gap: 7px
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Dark overlay
  },
  completedTitle: {
    fontSize: scale(14),
    lineHeight: scale(21), // 14 * 1.5
    fontWeight: '700',
    color: Theme.colors.white,
  },
  completedSubtitle: {
    fontSize: scale(10.5),
    lineHeight: scale(14), // 10.5 * 1.3333333333333333
    fontWeight: '400',
    color: '#D1D5DC', // Exact Figma color
  },
  videoInfo: {
    position: 'absolute',
    bottom: scale(10.5),
    left: scale(10.5),
    gap: 0,
  },
  videoTitle: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5), // 12.25 * 1.4285714285714286
    fontWeight: '700',
    color: Theme.colors.white,
  },
  videoDuration: {
    fontSize: scale(10.5),
    lineHeight: scale(14), // 10.5 * 1.3333333333333333
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.8)',
  },
});

