/**
 * VoiceUI component
 * Provides UI for voice guidance settings and feedback
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, Slider } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { voiceGuidance } from '../utils/voiceGuidance';
import { Card } from './Card';
import { spacing, typography } from '../theme';

export const VoiceUI: React.FC = () => {
  const { colors } = useTheme();
  const [enabled, setEnabled] = useState(true);
  const [rate, setRate] = useState(1.0);

  useEffect(() => {
    voiceGuidance.initialize().then(() => {
      const settings = voiceGuidance.getSettings();
      setEnabled(settings.enabled);
      setRate(settings.rate);
    });
  }, []);

  const handleToggle = async (value: boolean) => {
    setEnabled(value);
    await voiceGuidance.setEnabled(value);
  };

  const handleRateChange = async (value: number) => {
    setRate(value);
    await voiceGuidance.setRate(value);
  };

  return (
    <Card style={styles.container}>
      <Text style={[typography.h6, { color: colors.text.primary, marginBottom: spacing.md }]}>
        Voice Guidance
      </Text>

      <View style={styles.row}>
        <Text style={[typography.body, { color: colors.text.secondary, flex: 1 }]}>
          Enable Voice Guidance
        </Text>
        <Switch
          value={enabled}
          onValueChange={handleToggle}
          trackColor={{ false: colors.gray[300], true: colors.primary[600] }}
          thumbColor={colors.text.inverse}
        />
      </View>

      {enabled && (
        <View style={styles.sliderContainer}>
          <Text style={[typography.body, { color: colors.text.secondary, marginBottom: spacing.sm }]}>
            Speech Rate: {rate.toFixed(1)}x
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={0.5}
            maximumValue={2.0}
            step={0.1}
            value={rate}
            onValueChange={handleRateChange}
            minimumTrackTintColor={colors.primary[600]}
            maximumTrackTintColor={colors.gray[300]}
            thumbTintColor={colors.primary[600]}
          />
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sliderContainer: {
    marginTop: spacing.md,
  },
  slider: {
    width: '100%',
    height: 40,
  },
});

