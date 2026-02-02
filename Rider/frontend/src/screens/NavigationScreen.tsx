import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { navigationService, NavigationState } from '../services/navigationService';
import { directionsService, LatLng } from '../services/directionsService';
import { voiceGuidance } from '../utils/voiceGuidance';
import { useTheme } from '../theme/ThemeContext';
import { makeAccessibleButton, a11yLabels } from '../theme/accessibility';

interface NavigationScreenProps {
  destination: LatLng;
  destinationAddress: string;
  onArrived: () => void;
  onCancel: () => void;
}

export const NavigationScreen: React.FC<NavigationScreenProps> = ({
  destination,
  destinationAddress,
  onArrived,
  onCancel,
}) => {
  const { colors } = useTheme();
  const mapRef = useRef<MapView>(null);
  const [navState, setNavState] = useState<NavigationState | null>(null);
  const [loading, setLoading] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [routeCoordinates, setRouteCoordinates] = useState<LatLng[]>([]);

  useEffect(() => {
    initializeNavigation();
    
    return () => {
      navigationService.stopNavigation();
      voiceGuidance.stop();
    };
  }, []);

  const initializeNavigation = async () => {
    try {
      await voiceGuidance.initialize();
      
      await navigationService.startNavigation(destination, (state) => {
        setNavState(state);

        // Decode and set route polyline
        if (state.currentRoute) {
          const coords = directionsService.decodePolyline(state.currentRoute.polyline);
          setRouteCoordinates(coords);
        }

        // Announce turn instructions
        if (state.currentStep && voiceEnabled) {
          const distance = directionsService.formatDistance(state.distanceToNextTurn);
          
          // Announce at 500m, 200m, 100m, 50m
          if (
            state.distanceToNextTurn <= 500 &&
            state.distanceToNextTurn > 450
          ) {
            voiceGuidance.speakTurnInstruction(distance, state.currentStep.instruction);
          } else if (
            state.distanceToNextTurn <= 200 &&
            state.distanceToNextTurn > 180
          ) {
            voiceGuidance.speakTurnInstruction(distance, state.currentStep.instruction);
          } else if (
            state.distanceToNextTurn <= 100 &&
            state.distanceToNextTurn > 80
          ) {
            voiceGuidance.speakTurnInstruction(distance, state.currentStep.instruction);
          }
        }

        // Check if arrived
        if (state.hasArrived) {
          voiceGuidance.speakArrival();
          setTimeout(() => onArrived(), 2000);
        }
      });

      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize navigation:', error);
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    const newState = !voiceEnabled;
    setVoiceEnabled(newState);
    voiceGuidance.setEnabled(newState);
    
    if (!newState) {
      voiceGuidance.stop();
    }
  };

  const centerOnLocation = () => {
    if (navState?.currentLocation && mapRef.current) {
      mapRef.current.animateCamera({
        center: {
          latitude: navState.currentLocation.lat,
          longitude: navState.currentLocation.lng,
        },
        zoom: 16,
      });
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.tertiary }]}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>Calculating route...</Text>
      </View>
    );
  }

  const eta = navigationService.getETA();
  const remainingDistance = navigationService.getRemainingDistance();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.gray[900] }]} edges={['top']}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={
          navState?.currentLocation
            ? {
                latitude: navState.currentLocation.lat,
                longitude: navState.currentLocation.lng,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
            : undefined
        }
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass
        followsUserLocation
      >
        {/* Route polyline */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates.map((c) => ({
              latitude: c.lat,
              longitude: c.lng,
            }))}
            strokeColor={colors.info[600]}
            strokeWidth={5}
          />
        )}

        {/* Destination marker */}
        <Marker
          coordinate={{
            latitude: destination.lat,
            longitude: destination.lng,
          }}
          title="Delivery Location"
          description={destinationAddress}
          pinColor={colors.error[500]}
        />
      </MapView>

      {/* Navigation info card */}
      <View style={[styles.infoCard, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={[styles.infoLabel, { color: colors.text.tertiary }]} allowFontScaling={true}>ETA</Text>
            <Text style={[styles.infoValue, { color: colors.text.primary }]} allowFontScaling={true}>
              {eta ? eta.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
            </Text>
          </View>
          <View style={[styles.infoDivider, { backgroundColor: colors.border.light }]} />
          <View style={styles.infoItem}>
            <Text style={[styles.infoLabel, { color: colors.text.tertiary }]} allowFontScaling={true}>Distance</Text>
            <Text style={[styles.infoValue, { color: colors.text.primary }]} allowFontScaling={true}>
              {directionsService.formatDistance(remainingDistance)}
            </Text>
          </View>
        </View>

        {navState?.currentStep && (
          <View style={[styles.instruction, { borderTopColor: colors.border.light }]}>
            <Text style={[styles.instructionDistance, { color: colors.primary[600] }]} allowFontScaling={true}>
              {directionsService.formatDistance(navState.distanceToNextTurn)}
            </Text>
            <Text style={[styles.instructionText, { color: colors.text.primary }]} numberOfLines={2} allowFontScaling={true}>
              {navState.currentStep.instruction}
            </Text>
          </View>
        )}
      </View>

      {/* Control buttons */}
      <View style={styles.controls}>
        <Pressable
          style={[styles.controlButton, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}
          onPress={toggleVoice}
          {...makeAccessibleButton(
            voiceEnabled ? "Disable voice guidance" : "Enable voice guidance",
            "Double tap to toggle turn-by-turn voice instructions"
          )}
        >
          <Text style={styles.controlIcon}>{voiceEnabled ? '🔊' : '🔇'}</Text>
        </Pressable>

        <Pressable
          style={[styles.controlButton, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}
          onPress={centerOnLocation}
          {...makeAccessibleButton(
            "Center map on location",
            "Double tap to center the map on your current location"
          )}
        >
          <Text style={styles.controlIcon}>🎯</Text>
        </Pressable>

        <Pressable
          style={[styles.controlButton, { backgroundColor: colors.error[500], shadowColor: colors.overlay.black }]}
          onPress={onCancel}
          {...makeAccessibleButton(
            a11yLabels.stopNavigation,
            "Double tap to stop navigation and return to orders"
          )}
        >
          <Text style={[styles.cancelIcon, { color: colors.text.inverse }]}>✕</Text>
        </Pressable>
      </View>

      {/* Address bar */}
      <View style={[styles.addressBar, { backgroundColor: colors.background.primary, shadowColor: colors.overlay.black }]}>
        <Text style={styles.addressIcon} allowFontScaling={true}>📍</Text>
        <Text style={[styles.addressText, { color: colors.text.primary }]} numberOfLines={1} allowFontScaling={true}>
          {destinationAddress}
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  infoCard: {
    position: 'absolute',
    top: 20,
    left: 16,
    right: 16,
    borderRadius: 16,
    padding: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoDivider: {
    width: 1,
    marginHorizontal: 16,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  instruction: {
    borderTopWidth: 1,
    paddingTop: 12,
  },
  instructionDistance: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  instructionText: {
    fontSize: 16,
    lineHeight: 22,
  },
  controls: {
    position: 'absolute',
    bottom: 100,
    right: 16,
    gap: 12,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  controlIcon: {
    fontSize: 24,
  },
  cancelIcon: {
    fontSize: 24,
  },
  addressBar: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 100,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  addressIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
});

