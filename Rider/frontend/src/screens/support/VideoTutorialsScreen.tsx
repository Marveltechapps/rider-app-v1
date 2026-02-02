/**
 * Video Tutorials Screen
 * Displays categorized video tutorials for riders
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography, borderRadius } from '../../theme';
import { makeAccessibleButton } from '../../theme/accessibility';

interface VideoTutorialsScreenProps {
  onBack: () => void;
}

interface VideoTutorial {
  id: string;
  title: string;
  description: string;
  duration: string;
  thumbnailUrl?: string;
  videoUrl: string;
  category: string;
}

const TUTORIALS: VideoTutorial[] = [
  {
    id: '1',
    title: 'Getting Started with Rider App',
    description: 'Learn how to set up your profile, start your first shift, and accept orders',
    duration: '5:30',
    videoUrl: 'https://example.com/tutorials/getting-started',
    category: 'Getting Started',
  },
  {
    id: '2',
    title: 'Accepting and Managing Orders',
    description: 'Master the order acceptance flow, view order details, and track deliveries',
    duration: '7:15',
    videoUrl: 'https://example.com/tutorials/orders',
    category: 'Orders',
  },
  {
    id: '3',
    title: 'Navigation and Route Optimization',
    description: 'Use turn-by-turn navigation, voice guidance, and optimize your delivery routes',
    duration: '6:45',
    videoUrl: 'https://example.com/tutorials/navigation',
    category: 'Navigation',
  },
  {
    id: '4',
    title: 'Managing Your Earnings',
    description: 'Track earnings, request payouts, and understand payment methods',
    duration: '4:20',
    videoUrl: 'https://example.com/tutorials/earnings',
    category: 'Earnings',
  },
  {
    id: '5',
    title: 'Safety Features and SOS',
    description: 'Learn about safety features, incident reporting, and emergency contacts',
    duration: '3:50',
    videoUrl: 'https://example.com/tutorials/safety',
    category: 'Safety',
  },
  {
    id: '6',
    title: 'Profile and Document Management',
    description: 'Update your profile, upload documents, and manage payment methods',
    duration: '5:10',
    videoUrl: 'https://example.com/tutorials/profile',
    category: 'Profile',
  },
];

const CATEGORIES = ['All', 'Getting Started', 'Orders', 'Navigation', 'Earnings', 'Safety', 'Profile'];

export const VideoTutorialsScreen: React.FC<VideoTutorialsScreenProps> = ({
  onBack,
}) => {
  const { colors } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loadingVideo, setLoadingVideo] = useState<string | null>(null);

  const filteredTutorials = selectedCategory === 'All'
    ? TUTORIALS
    : TUTORIALS.filter((t) => t.category === selectedCategory);

  const handlePlayVideo = async (tutorial: VideoTutorial) => {
    setLoadingVideo(tutorial.id);
    try {
      // In production, this would open a video player or navigate to video screen
      // For now, we'll open the URL
      const canOpen = await Linking.canOpenURL(tutorial.videoUrl);
      if (canOpen) {
        await Linking.openURL(tutorial.videoUrl);
      } else {
        // Fallback: Show alert that video player would open
        console.log('Would open video player for:', tutorial.title);
      }
    } catch (error) {
      console.error('Failed to open video:', error);
    } finally {
      setLoadingVideo(null);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          {...makeAccessibleButton('Go back', 'Double tap to go back to help center')}
        >
          <Icon name="chevron-left" size="md" color={colors.primary[600]} />
          <Text style={[styles.backButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>Video Tutorials</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.categoryScroll, { backgroundColor: colors.background.primary }]}
        contentContainerStyle={styles.categoryContent}
      >
        {CATEGORIES.map((category) => (
          <Pressable
            key={category}
            style={[
              styles.categoryChip,
              {
                backgroundColor: selectedCategory === category ? colors.primary[600] : colors.background.secondary,
                borderColor: selectedCategory === category ? colors.primary[600] : colors.border.light,
              },
            ]}
            onPress={() => setSelectedCategory(category)}
            {...makeAccessibleButton(
              `Filter by ${category}`,
              `Double tap to filter tutorials by ${category}`
            )}
          >
            <Text
              style={[
                styles.categoryChipText,
                { color: selectedCategory === category ? colors.text.inverse : colors.text.primary },
              ]}
              allowFontScaling={true}
            >
              {category}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Tutorials List */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredTutorials.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Icon name="camera" size="xl" color={colors.text.tertiary} />
            <Text style={[styles.emptyText, { color: colors.text.secondary }]} allowFontScaling={true}>
              No tutorials found
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.text.tertiary }]} allowFontScaling={true}>
              Try selecting a different category
            </Text>
          </Card>
        ) : (
          filteredTutorials.map((tutorial) => (
            <Card key={tutorial.id} style={[styles.tutorialCard, { backgroundColor: colors.background.primary }]}>
              <View style={styles.tutorialHeader}>
                <View style={[styles.thumbnailPlaceholder, { backgroundColor: colors.primary[100] }]}>
                  <Icon name="camera" size="lg" color={colors.primary[600]} />
                </View>
                <View style={styles.tutorialInfo}>
                  <Text style={[styles.tutorialCategory, { color: colors.primary[600] }]} allowFontScaling={true}>
                    {tutorial.category}
                  </Text>
                  <Text style={[styles.tutorialTitle, { color: colors.text.primary }]} allowFontScaling={true}>
                    {tutorial.title}
                  </Text>
                  <Text style={[styles.tutorialDescription, { color: colors.text.secondary }]} allowFontScaling={true}>
                    {tutorial.description}
                  </Text>
                  <View style={styles.tutorialMeta}>
                    <Icon name="pulse" size="sm" color={colors.text.tertiary} />
                    <Text style={[styles.tutorialDuration, { color: colors.text.tertiary }]} allowFontScaling={true}>
                      {tutorial.duration}
                    </Text>
                  </View>
                </View>
              </View>
              <Pressable
                style={[styles.playButton, { backgroundColor: colors.primary[600] }]}
                onPress={() => handlePlayVideo(tutorial)}
                disabled={loadingVideo === tutorial.id}
                {...makeAccessibleButton(
                  `Play ${tutorial.title}`,
                  `Double tap to play video tutorial: ${tutorial.title}`
                )}
              >
                {loadingVideo === tutorial.id ? (
                  <ActivityIndicator color={colors.text.inverse} size="small" />
                ) : (
                  <>
                    <Icon name="play" size="md" color={colors.text.inverse} />
                    <Text style={[styles.playButtonText, { color: colors.text.inverse }]} allowFontScaling={true}>
                      Play Video
                    </Text>
                  </>
                )}
              </Pressable>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  backButtonText: {
    ...typography.body,
    fontWeight: '600',
  },
  headerTitle: {
    ...typography.h4,
    flex: 1,
    textAlign: 'center',
  },
  categoryScroll: {
    borderBottomWidth: 1,
  },
  categoryContent: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  categoryChipText: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  emptyCard: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.h5,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  tutorialCard: {
    padding: spacing.md,
  },
  tutorialHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  thumbnailPlaceholder: {
    width: 120,
    height: 80,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tutorialInfo: {
    flex: 1,
  },
  tutorialCategory: {
    ...typography.caption,
    fontWeight: '600',
    marginBottom: spacing.xs / 2,
  },
  tutorialTitle: {
    ...typography.h6,
    marginBottom: spacing.xs,
  },
  tutorialDescription: {
    ...typography.bodySmall,
    marginBottom: spacing.sm,
  },
  tutorialMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  tutorialDuration: {
    ...typography.caption,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  playButtonText: {
    ...typography.body,
    fontWeight: '600',
  },
});

