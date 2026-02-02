import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gamificationService, RiderLevel } from '../../services/gamificationService';
import { useTheme } from '../../theme/ThemeContext';

interface LevelProgressScreenProps {
  token: string;
  onBack: () => void;
}

const LEVEL_NAMES = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];

export const LevelProgressScreen: React.FC<LevelProgressScreenProps> = ({
  token,
  onBack,
}) => {
  const { colors } = useTheme();
  const [levelInfo, setLevelInfo] = useState<RiderLevel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLevelInfo();
  }, []);

  const loadLevelInfo = async () => {
    setLoading(true);
    try {
      const data = await gamificationService.getRiderLevel();
      setLevelInfo(data);
    } catch (error) {
      console.error('Failed to load level info:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
            Loading level info...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!levelInfo) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <Text style={[styles.errorText, { color: colors.error[600] }]}>
            Failed to load level info
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const progress = (levelInfo.xp / levelInfo.xpRequired) * 100;
  const xpRemaining = levelInfo.xpRequired - levelInfo.xp;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable onPress={onBack}>
          <Text style={[styles.backButton, { color: colors.primary[600] }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>Level Progress</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView>
        {/* Current Level */}
        <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
          <View style={styles.levelHeader}>
            <Text style={[styles.currentLevelLabel, { color: colors.text.secondary }]}>
              Current Level
            </Text>
            <View
              style={[
                styles.levelBadge,
                { backgroundColor: levelInfo.color, borderColor: levelInfo.color },
              ]}
            >
              <Text style={styles.levelBadgeText}>{levelInfo.name}</Text>
              <Text style={styles.levelNumber}>Level {levelInfo.level}</Text>
            </View>
          </View>

          {/* XP Progress */}
          <View style={styles.xpContainer}>
            <View style={styles.xpHeader}>
              <Text style={[styles.xpLabel, { color: colors.text.primary }]}>Experience Points</Text>
              <Text style={[styles.xpValue, { color: colors.primary[600] }]}>
                {levelInfo.xp} / {levelInfo.xpRequired} XP
              </Text>
            </View>

            <View style={[styles.progressBar, { backgroundColor: colors.background.secondary }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    backgroundColor: levelInfo.color,
                  },
                ]}
              />
            </View>

            <Text style={[styles.xpRemaining, { color: colors.text.secondary }]}>
              {xpRemaining} XP needed for next level
            </Text>
          </View>
        </View>

        {/* Current Perks */}
        <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Your Perks
          </Text>
          {levelInfo.perks.map((perk, index) => (
            <View key={index} style={styles.perkItem}>
              <Text style={styles.perkIcon}>✓</Text>
              <Text style={[styles.perkText, { color: colors.text.primary }]}>
                {perk}
              </Text>
            </View>
          ))}
        </View>

        {/* All Levels */}
        <View style={[styles.card, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            All Levels
          </Text>
          {LEVEL_NAMES.map((name, index) => {
            const level = index + 1;
            const isCurrentLevel = level === levelInfo.level;
            const isPastLevel = level < levelInfo.level;
            const levelColor = gamificationService.getLevelColor(name);

            return (
              <View key={level} style={styles.levelItem}>
                <View
                  style={[
                    styles.levelDot,
                    { backgroundColor: levelColor },
                    !isPastLevel && !isCurrentLevel && { opacity: 0.3 },
                  ]}
                />
                <View style={styles.levelContent}>
                  <Text
                    style={[
                      styles.levelName,
                      { color: isCurrentLevel ? levelColor : colors.text.primary },
                      isCurrentLevel && { fontWeight: '700' },
                    ]}
                  >
                    Level {level}: {name}
                    {isCurrentLevel && ' (Current)'}
                  </Text>
                  <View style={styles.perksPreview}>
                    {gamificationService.getLevelPerks(level).slice(0, 2).map((perk, i) => (
                      <Text
                        key={i}
                        style={[styles.perkPreviewText, { color: colors.text.secondary }]}
                        numberOfLines={1}
                      >
                        • {perk}
                      </Text>
                    ))}
                  </View>
                </View>
                {isPastLevel && (
                  <Text style={[styles.checkmark, { color: colors.success[600] }]}>✓</Text>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  card: {
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  levelHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  currentLevelLabel: {
    fontSize: 14,
    marginBottom: 12,
  },
  levelBadge: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 3,
    alignItems: 'center',
  },
  levelBadgeText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  levelNumber: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  xpContainer: {
    marginTop: 8,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  xpLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  xpValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressBar: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  xpRemaining: {
    fontSize: 14,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  perkIcon: {
    fontSize: 20,
    color: '#10B981',
    marginRight: 12,
  },
  perkText: {
    fontSize: 16,
    flex: 1,
  },
  levelItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  levelDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginTop: 4,
    marginRight: 12,
  },
  levelContent: {
    flex: 1,
  },
  levelName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  perksPreview: {
    marginTop: 4,
  },
  perkPreviewText: {
    fontSize: 13,
    marginBottom: 2,
  },
  checkmark: {
    fontSize: 24,
    fontWeight: '700',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
});

