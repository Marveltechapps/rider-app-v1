import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import { useTheme } from '../../theme/ThemeContext';

export type IllustrationType =
  | 'no-orders'
  | 'no-earnings'
  | 'no-achievements'
  | 'offline'
  | 'error'
  | 'success'
  | 'loading';

interface EmptyStateIllustrationProps {
  type: IllustrationType;
  title: string;
  message: string;
  actionButton?: React.ReactNode;
}

export const EmptyStateIllustration: React.FC<EmptyStateIllustrationProps> = ({
  type,
  title,
  message,
  actionButton,
}) => {
  const { colors } = useTheme();

  const getIllustration = () => {
    // In production, these would be actual Lottie animation files
    const illustrations: Record<IllustrationType, string> = {
      'no-orders': '📦',
      'no-earnings': '💰',
      'no-achievements': '🏆',
      'offline': '📡',
      'error': '❌',
      'success': '✅',
      'loading': '⏳',
    };

    return illustrations[type];
  };

  return (
    <View style={styles.container}>
      <View style={[styles.illustrationContainer, { backgroundColor: colors.background.secondary }]}>
        <Text style={styles.emoji}>{getIllustration()}</Text>
      </View>

      <Text style={[styles.title, { color: colors.text.primary }]}>
        {title}
      </Text>
      <Text style={[styles.message, { color: colors.text.secondary }]}>
        {message}
      </Text>

      {actionButton && <View style={styles.actionContainer}>{actionButton}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  illustrationContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 64,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  actionContainer: {
    marginTop: 8,
  },
});

