import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingIllustrationProps {
  step: number;
  title: string;
  description: string;
}

const ILLUSTRATIONS = [
  {
    emoji: '🚀',
    color: '#10B981',
  },
  {
    emoji: '📦',
    color: '#3B82F6',
  },
  {
    emoji: '💰',
    color: '#F59E0B',
  },
  {
    emoji: '🏆',
    color: '#8B5CF6',
  },
];

export const OnboardingIllustration: React.FC<OnboardingIllustrationProps> = ({
  step,
  title,
  description,
}) => {
  const { colors } = useTheme();
  const illustration = ILLUSTRATIONS[step % ILLUSTRATIONS.length];

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.illustrationCircle,
          { backgroundColor: illustration.color + '20' },
        ]}
      >
        <Text style={styles.emoji}>{illustration.emoji}</Text>
      </View>

      <Text style={[styles.title, { color: colors.text.primary }]}>
        {title}
      </Text>
      <Text style={[styles.description, { color: colors.text.secondary }]}>
        {description}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  illustrationCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  emoji: {
    fontSize: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
});

