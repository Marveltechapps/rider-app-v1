/**
 * Select Hub Screen Component
 * Hub selection screen matching Figma design
 * 
 * @component
 * @example
 * <SelectHubScreen />
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import CircleInfoIcon from '../components/icons/CircleInfoIcon';
import HubIcon from '../components/icons/HubIcon';
import MapViewIcon from '../components/icons/MapViewIcon';
import UseLocationIcon from '../components/icons/UseLocationIcon';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Hub {
  id: string;
  name: string;
  distance: string;
  address: string;
  hubId: string;
  dispatchBays: string;
}

const MOCK_HUBS: Hub[] = [
  {
    id: 'hub-001',
    name: 'Koramangala Hub',
    distance: '2.4 km',
    address: '12, 4th Block, Industrial Layout, Koramangala',
    hubId: 'hub-001',
    dispatchBays: '12 Dispatch Bays',
  },
  {
    id: 'hub-002',
    name: 'Indiranagar Dispatch',
    distance: '4.1 km',
    address: '88, 100ft Road, Near Metro Station, Indiranagar',
    hubId: 'hub-002',
    dispatchBays: '8 Dispatch Bays',
  },
  {
    id: 'hub-003',
    name: 'HSR Layout Center',
    distance: '5.8 km',
    address: 'Sector 2, HSR Layout, Bangalore',
    hubId: 'hub-003',
    dispatchBays: '15 Dispatch Bays',
  },
];

export default function SelectHubScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [selectedHub, setSelectedHub] = useState<Hub | null>(null);

  const handleHubSelect = (hub: Hub) => {
    setSelectedHub(hub);
  };

  const handleUseLocation = () => {
    // TODO: Implement location detection
    console.log('Use my location...');
  };

  const handleConfirmHub = () => {
    if (selectedHub) {
      // Navigate to Vehicle Details screen
      router.replace({
        pathname: '/vehicle-details',
        params: {
          hubId: selectedHub.id,
          hubName: selectedHub.name,
        },
      });
    }
  };

  const handleBack = () => {
    router.replace('/search-location');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        {/* Header */}
        <Header
          title="Select Hub"
          subtitle="Choose your primary pickup location"
          onBack={handleBack}
        />

        {/* Scrollable Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Map View Section */}
            <View style={styles.mapViewContainer}>
              <View style={styles.mapPlaceholder} />
              <View style={styles.mapViewButton}>
                <MapViewIcon size={scale(28)} color="#6B7280" />
                <Text style={styles.mapViewText}>Map View</Text>
              </View>
            </View>

            {/* Nearby Hubs Section */}
            <View style={styles.nearbyHubsSection}>
              <View style={styles.nearbyHubsHeader}>
                <Text style={styles.nearbyHubsTitle}>Nearby Hubs</Text>
                <TouchableOpacity
                  style={styles.useLocationButton}
                  onPress={handleUseLocation}
                  activeOpacity={0.7}
                >
                  <UseLocationIcon size={scale(10.5)} color="#32C96A" />
                  <Text style={styles.useLocationText}>Use my location</Text>
                </TouchableOpacity>
              </View>

              {/* Hub Cards */}
              <View style={styles.hubsList}>
                {MOCK_HUBS.map((hub) => {
                  const isSelected = selectedHub?.id === hub.id;
                  return (
                    <TouchableOpacity
                      key={hub.id}
                      style={[
                        styles.hubCard,
                        isSelected && styles.hubCardSelected,
                      ]}
                      onPress={() => handleHubSelect(hub)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.hubCardContent}>
                        <View style={styles.hubIconContainer}>
                          <HubIcon size={scale(42)} color="#6A7282" />
                        </View>
                        <View style={styles.hubInfo}>
                          <View style={styles.hubHeader}>
                            <Text style={styles.hubName}>{hub.name}</Text>
                            <View style={styles.distanceBadge}>
                              <Text style={styles.distanceText}>{hub.distance}</Text>
                            </View>
                          </View>
                          <Text style={styles.hubAddress}>{hub.address}</Text>
                          <View style={styles.hubBadges}>
                            <View style={styles.hubBadge}>
                              <Text style={styles.hubBadgeText}>ID: {hub.hubId}</Text>
                            </View>
                            <View style={styles.hubBadge}>
                              <Text style={styles.hubBadgeText}>{hub.dispatchBays}</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Info Box */}
            <View style={styles.infoBox}>
              <CircleInfoIcon size={scale(17.5)} color="#155DFC" />
              <Text style={styles.infoText}>
                This will be your primary reporting location. You can change this later from settings.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={[
              styles.confirmButton,
              !selectedHub && styles.confirmButtonDisabled,
            ]}
            onPress={handleConfirmHub}
            disabled={!selectedHub}
            activeOpacity={0.7}
          >
            <Text
              variant="loginButton"
              color={!selectedHub ? '#6B7280' : Theme.colors.white}
              style={styles.confirmButtonText}
            >
              Confirm Hub
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', // Exact Figma background
  },
  mainContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(21),
    paddingBottom: verticalScale(21),
  },
  content: {
    width: '100%',
    maxWidth: scale(360),
    alignSelf: 'center',
    gap: verticalScale(21),
  },
  mapViewContainer: {
    width: '100%',
    height: scale(168),
    backgroundColor: '#E5E7EB',
    borderWidth: 1,
    borderColor: '#D1D5DC',
    borderRadius: scale(14),
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapViewButton: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    top: scale(57.75),
    alignSelf: 'center',
    width: scale(53.63),
  },
  mapViewText: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5),
    color: '#6A7282',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
    textAlign: 'center',
    marginTop: scale(7),
  },
  mapPlaceholder: {
    position: 'absolute',
    top: scale(1),
    left: scale(1),
    width: scale(358),
    height: scale(166),
    backgroundColor: 'rgba(0, 0, 0, 0)',
  },
  nearbyHubsSection: {
    width: '100%',
    gap: verticalScale(8),
  },
  nearbyHubsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  nearbyHubsTitle: {
    fontSize: scale(15.75),
    lineHeight: scale(23.63),
    color: '#101828',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '700',
  },
  useLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(3.5),
    height: scale(17.5),
  },
  useLocationText: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5),
    color: '#32C96A',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  hubsList: {
    width: '100%',
    gap: verticalScale(12 ),
  },
  hubCard: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: scale(8),
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    minHeight: scale(120),
  },
  hubCardSelected: {
    borderColor: Theme.colors.primaryMedium,
    borderWidth: 2,
    paddingHorizontal: scale(15), // Adjust for 2px border (16 - 1 = 15)
    paddingVertical: scale(15),
  },
  hubCardContent: {
    flexDirection: 'row',
    gap: scale(12),
    width: '100%',
  },
  hubIconContainer: {
    width: scale(42),
    height: scale(42),
    justifyContent: 'center',
    alignItems: 'center',
  },
  hubInfo: {
    flex: 1,
    gap: scale(4),
  },
  hubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  hubName: {
    fontSize: scale(14),
    lineHeight: scale(21),
    color: '#101828',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '700',
    flex: 1,
  },
  distanceBadge: {
    backgroundColor: '#F3F4F6',
    borderRadius: scale(8.75),
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    height: scale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: scale(12),
    lineHeight: scale(14),
    color: '#4A5565',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  hubAddress: {
    fontSize: scale(12.25),
    lineHeight: scale(17.5),
    color: '#6A7282',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  hubBadges: {
    flexDirection: 'row',
    gap: scale(12),
    width: '100%',
  },
  hubBadge: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: scale(4),
    paddingHorizontal: scale(10),
    paddingVertical: scale(0.75),
    height: scale(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  hubBadgeText: {
    fontSize: scale(10),
    lineHeight: scale(15),
    color: '#6B7280',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  infoBox: {
    flexDirection: 'row',
    gap: scale(8),
    backgroundColor: '#EFF6FF',
    borderRadius: scale(8),
    padding: scale(14),
    paddingTop: scale(8),
    paddingBottom: scale(8),
    width: '100%',
  },
  infoText: {
    flex: 1,
    fontSize: scale(10),
    lineHeight: scale(14),
    color: '#1447E6',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  bottomSection: {
    backgroundColor: Theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(21),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  confirmButton: {
    height: scale(42),
    backgroundColor: '#32C96A',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.buttonPrimary,
  },
  confirmButtonDisabled: {
    backgroundColor: '#E5E7EB',
    opacity: 0.5,
  },
  confirmButtonText: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5),
    fontWeight: '700',
    textAlign: 'center',
  },
});

