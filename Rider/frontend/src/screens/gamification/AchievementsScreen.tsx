import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gamificationService, Badge } from '../../services/gamificationService';
import { useTheme } from '../../theme/ThemeContext';

interface AchievementsScreenProps {
  token: string;
  onBack: () => void;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  token,
  onBack,
}) => {
  const { colors } = useTheme();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    loadBadges();
  }, []);

  const loadBadges = async () => {
    setLoading(true);
    try {
      const badgeData = await gamificationService.getBadges();
      setBadges(badgeData);
    } catch (error) {
      console.error('Failed to load badges:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async (badge: Badge) => {
    if (!badge.unlockedAt) return;

    try {
      const shareUrl = await gamificationService.shareAchievement(badge.id);
      await Share.share({
        message: `I just unlocked the "${badge.name}" badge! 🎉`,
        url: shareUrl,
      });
    } catch (error) {
      console.error('Failed to share achievement:', error);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return '#FFD700';
      case 'epic':
        return '#A855F7';
      case 'rare':
        return '#3B82F6';
      default:
        return '#9CA3AF';
    }
  };

  const filteredBadges = badges.filter((b) => {
    if (filter === 'unlocked') return !!b.unlockedAt;
    if (filter === 'locked') return !b.unlockedAt;
    return true;
  });

  const renderBadge = ({ item }: { item: Badge }) => {
    const isUnlocked = !!item.unlockedAt;
    const rarityColor = getRarityColor(item.rarity);

    return (
      <Pressable
        style={[
          styles.badgeCard,
          !isUnlocked && styles.badgeCardLocked,
        ]}
        onPress={() => isUnlocked && handleShare(item)}
      >
        <View
          style={[
            styles.badgeIconContainer,
            { borderColor: rarityColor },
            !isUnlocked && styles.badgeIconLocked,
          ]}
        >
          <Text style={[styles.badgeIcon, !isUnlocked && styles.badgeIconGray]}>
            {item.icon}
          </Text>
        </View>

        <Text style={[styles.badgeName, !isUnlocked && styles.badgeNameLocked]}>
          {item.name}
        </Text>
        <Text style={styles.badgeDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={[styles.rarityBadge, { backgroundColor: rarityColor }]}>
          <Text style={styles.rarityText}>{item.rarity.toUpperCase()}</Text>
        </View>

        {isUnlocked && item.unlockedAt && (
          <Text style={styles.unlockedDate}>
            Unlocked: {new Date(item.unlockedAt).toLocaleDateString()}
          </Text>
        )}

        {!isUnlocked && item.progress !== undefined && item.target !== undefined && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${(item.progress / item.target) * 100}%`,
                    backgroundColor: rarityColor,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {item.progress}/{item.target}
            </Text>
          </View>
        )}
      </Pressable>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
            Loading achievements...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable onPress={onBack}>
          <Text style={[styles.backButton, { color: colors.primary[600] }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>Achievements</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.filterBar}>
        {(['all', 'unlocked', 'locked'] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.filterButton,
              filter === f && { backgroundColor: colors.primary[600] },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === f ? colors.text.inverse : colors.text.secondary },
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredBadges}
        renderItem={renderBadge}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
              No {filter !== 'all' ? filter : ''} badges
            </Text>
          </View>
        }
      />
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
  filterBar: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  badgeCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  badgeCardLocked: {
    opacity: 0.6,
  },
  badgeIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#F9FAFB',
  },
  badgeIconLocked: {
    backgroundColor: '#E5E7EB',
  },
  badgeIcon: {
    fontSize: 40,
  },
  badgeIconGray: {
    opacity: 0.3,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  badgeNameLocked: {
    color: '#9CA3AF',
  },
  badgeDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  rarityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  rarityText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  unlockedDate: {
    fontSize: 10,
    color: '#10B981',
    fontWeight: '600',
  },
  progressContainer: {
    width: '100%',
    marginTop: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
});

