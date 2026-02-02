/**
 * Shift Card Component
 * Individual shift card with selection, peak time badge, and incentive banner
 */

import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Theme } from '../../constants/Theme';
import { scale } from '../../utils/responsive';
import Text from '../common/Text';
import CupIcon from '../icons/CupIcon';
import FlameIcon from '../icons/FlameIcon';
import LightningIcon from '../icons/LightningIcon';
import RadioIcon from '../icons/RadioIcon';

export interface Shift {
  id: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  hasBreak: boolean;
  isPeakTime: boolean;
  hasIncentive: boolean;
  incentiveAmount?: number;
}

interface ShiftCardProps {
  shift: Shift;
  selected: boolean;
  onPress: () => void;
}

export default function ShiftCard({ shift, selected, onPress }: ShiftCardProps) {
  const timeRange = `${shift.startTime} - ${shift.endTime}`;
  const durationText = `${shift.durationHours} Hour Shift`;

  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Peak Time Badge */}
      {shift.isPeakTime && (
        <View style={styles.peakTimeBadge}>
          <FlameIcon size={scale(10.5)} color="#FFFFFF" />
          <Text variant="caption" color={Theme.colors.white} style={styles.peakTimeText}>
            PEAK TIME
          </Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.leftSection}>
          {/* Time Range */}
          <Text variant="h3" color={Theme.colors.textDark} style={styles.timeRange}>
            {timeRange}
          </Text>

          {/* Badges Row */}
          <View style={styles.badgesRow}>
            {/* Duration Badge */}
            <View style={styles.durationBadge}>
              <Text variant="caption" color={Theme.colors.textLabel} style={styles.badgeText}>
                {durationText}
              </Text>
            </View>

            {/* Break Badge */}
            {shift.hasBreak && (
              <View style={styles.breakBadge}>
                <CupIcon size={scale(10.5)} color={Theme.colors.textGrey} />
                <Text variant="caption" color={Theme.colors.textGrey} style={styles.badgeText}>
                  10 min break
                </Text>
              </View>
            )}
          </View>

          {/* Incentive Banner */}
          {shift.hasIncentive && shift.incentiveAmount && (
            <View style={styles.incentiveBanner}>
              <LightningIcon size={scale(10.5)} color={Theme.colors.primaryMedium} />
              <Text variant="bodySm" color={Theme.colors.primaryMedium} style={styles.incentiveText}>
                Extra ₹{shift.incentiveAmount} on this slot!
              </Text>
            </View>
          )}
        </View>

        {/* Radio Button */}
        <View style={styles.radioContainer}>
          <RadioIcon
            size={scale(21)}
            selected={selected}
            color={Theme.colors.gray200}
            selectedColor={Theme.colors.primaryMedium}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: scale(8),
    padding: scale(16),
    paddingRight: scale(12),
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: scale(16),
    position: 'relative',
    ...Theme.shadows.small,
  },
  cardSelected: {
    borderColor: Theme.colors.primaryMedium,
    shadowColor: Theme.colors.primaryMedium,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 6,
  },
  peakTimeBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Theme.colors.primaryMedium,
    borderTopRightRadius: scale(8),
    borderBottomLeftRadius: scale(12.75),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingHorizontal: scale(7),
    paddingVertical: scale(4),
    zIndex: 1,
  },
  peakTimeText: {
    fontSize: scale(10),
    lineHeight: scale(15),
    fontWeight: '700',
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: scale(16),
  },
  leftSection: {
    flex: 1,
    gap: scale(11),
  },
  timeRange: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5),
    fontWeight: '700',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
    flexWrap: 'wrap',
  },
  durationBadge: {
    paddingVertical: scale(1.75),
    paddingHorizontal: scale(7),
    borderWidth: 1,
    borderColor: Theme.colors.borderGrey,
    borderRadius: scale(4),
  },
  breakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    paddingVertical: scale(1),
    paddingHorizontal: scale(6),
    backgroundColor: Theme.colors.gray100,
    borderRadius: scale(4),
  },
  badgeText: {
    fontSize: scale(10.5),
    lineHeight: scale(14),
    fontWeight: '400',
  },
  incentiveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(7),
    paddingVertical: scale(7),
    paddingLeft: scale(7),
    backgroundColor: 'rgba(50, 201, 106, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(50, 201, 106, 0.2)',
    borderRadius: scale(8),
  },
  incentiveText: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5),
    fontWeight: '700',
  },
  radioContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scale(20)
  },
});
