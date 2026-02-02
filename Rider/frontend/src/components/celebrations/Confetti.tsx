/**
 * Confetti celebration component
 */

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { springConfigs } from '../../theme/animations';

interface ConfettiProps {
  active: boolean;
  color?: string;
}

export const Confetti: React.FC<ConfettiProps> = ({ active, color = '#10B981' }) => {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: useSharedValue(Math.random() * 100),
    y: useSharedValue(-10),
    rotation: useSharedValue(0),
    scale: useSharedValue(1),
  }));

  useEffect(() => {
    if (active) {
      particles.forEach((particle) => {
        particle.y.value = withTiming(110, { duration: 2000 + Math.random() * 1000 });
        particle.x.value = withSpring(
          particle.x.value + (Math.random() - 0.5) * 50,
          springConfigs.wobbly
        );
        particle.rotation.value = withRepeat(
          withTiming(360, { duration: 1000 }),
          -1,
          false
        );
        particle.scale.value = withSequence(
          withSpring(1.2, springConfigs.bouncy),
          withSpring(1, springConfigs.gentle)
        );
      });
    }
  }, [active]);

  if (!active) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((particle) => {
        const style = useAnimatedStyle(() => ({
          position: 'absolute',
          left: `${particle.x.value}%`,
          top: `${particle.y.value}%`,
          width: 10,
          height: 10,
          backgroundColor: color,
          transform: [
            { rotate: `${particle.rotation.value}deg` },
            { scale: particle.scale.value },
          ],
        }));

        return <Animated.View key={particle.id} style={style} />;
      })}
    </View>
  );
};

