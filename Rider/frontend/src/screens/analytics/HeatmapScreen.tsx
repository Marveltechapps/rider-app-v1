import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Heatmap, PROVIDER_GOOGLE } from 'react-native-maps';
import { useTheme } from '../../theme/ThemeContext';
import { apiClient } from '../../services/apiClient';

interface HeatmapData {
  latitude: number;
  longitude: number;
  weight: number; // earnings or delivery count
}

interface HeatmapScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
}

export const HeatmapScreen: React.FC<HeatmapScreenProps> = ({
  token,
  riderId,
  onBack,
}) => {
  const { colors } = useTheme();
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<'deliveries' | 'earnings'>('deliveries');

  useEffect(() => {
    loadHeatmapData();
  }, [metric]);

  const loadHeatmapData = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<{ heatmap: HeatmapData[] }>(
        `/api/analytics/heatmap?riderId=${riderId}&metric=${metric}`
      );
      setHeatmapData(response.heatmap || []);
    } catch (error) {
      console.error('Failed to load heatmap data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCenterPoint = (): { latitude: number; longitude: number } => {
    if (heatmapData.length === 0) {
      return { latitude: 12.9716, longitude: 77.5946 }; // Bangalore default
    }

    const avgLat =
      heatmapData.reduce((sum, point) => sum + point.latitude, 0) /
      heatmapData.length;
    const avgLng =
      heatmapData.reduce((sum, point) => sum + point.longitude, 0) /
      heatmapData.length;

    return { latitude: avgLat, longitude: avgLng };
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
            Loading heatmap...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const center = getCenterPoint();

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable onPress={onBack}>
          <Text style={[styles.backButton, { color: colors.primary[600] }]}>← Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
          Delivery Heatmap
        </Text>
        <View style={{ width: 60 }} />
      </View>

      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: center.latitude,
          longitude: center.longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
      >
        <Heatmap
          points={heatmapData.map((point) => ({
            latitude: point.latitude,
            longitude: point.longitude,
            weight: point.weight,
          }))}
          radius={50}
          opacity={0.7}
          gradient={{
            colors: ['#00FF00', '#FFFF00', '#FF0000'],
            startPoints: [0.2, 0.5, 1.0],
            colorMapSize: 256,
          }}
        />
      </MapView>

      <View style={[styles.metricSelector, { backgroundColor: colors.background.primary }]}>
        <Pressable
          style={[
            styles.metricButton,
            metric === 'deliveries' && { backgroundColor: colors.primary[600] },
          ]}
          onPress={() => setMetric('deliveries')}
        >
          <Text
            style={[
              styles.metricText,
              { color: metric === 'deliveries' ? '#FFFFFF' : colors.text.secondary },
            ]}
          >
            📦 Deliveries
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.metricButton,
            metric === 'earnings' && { backgroundColor: colors.primary[600] },
          ]}
          onPress={() => setMetric('earnings')}
        >
          <Text
            style={[
              styles.metricText,
              { color: metric === 'earnings' ? '#FFFFFF' : colors.text.secondary },
            ]}
          >
            💰 Earnings
          </Text>
        </Pressable>
      </View>

      <View style={[styles.legend, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.legendTitle, { color: colors.text.primary }]}>
          Heat Intensity
        </Text>
        <View style={styles.legendGradient}>
          <View style={[styles.gradientBar, { backgroundColor: '#00FF00' }]} />
          <View style={[styles.gradientBar, { backgroundColor: '#FFFF00' }]} />
          <View style={[styles.gradientBar, { backgroundColor: '#FF0000' }]} />
        </View>
        <View style={styles.legendLabels}>
          <Text style={[styles.legendLabel, { color: colors.text.secondary }]}>Low</Text>
          <Text style={[styles.legendLabel, { color: colors.text.secondary }]}>High</Text>
        </View>
      </View>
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
  map: {
    flex: 1,
  },
  metricSelector: {
    position: 'absolute',
    top: 80,
    left: 16,
    right: 16,
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricText: {
    fontSize: 14,
    fontWeight: '600',
  },
  legend: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  legendGradient: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  gradientBar: {
    flex: 1,
  },
  legendLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendLabel: {
    fontSize: 12,
  },
});

