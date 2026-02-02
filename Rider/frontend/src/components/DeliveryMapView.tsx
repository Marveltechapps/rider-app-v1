import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Linking, Platform, Pressable } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";

interface DeliveryMapViewProps {
  destination: {
    lat: number;
    lng: number;
    address: string;
  };
  onNavigatePress?: () => void;
}

/**
 * Map view component for delivery navigation
 * Shows rider location and destination with route
 */
export const DeliveryMapView: React.FC<DeliveryMapViewProps> = ({ destination, onNavigatePress }) => {
  const mapRef = useRef<MapView>(null);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [routeCoordinates, setRouteCoordinates] = useState<{ latitude: number; longitude: number }[]>([]);

  useEffect(() => {
    let locationSubscription: Location.LocationSubscription | null = null;

    const startTracking = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== "granted") {
          console.warn("Location permission denied");
          setLoading(false);
          return;
        }

        // Get initial location
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const coords = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };

        setCurrentLocation(coords);
        setLoading(false);

        // Watch for location updates
        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 5000,
            distanceInterval: 10,
          },
          (newLocation) => {
            setCurrentLocation({
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            });
          }
        );

        // Fit map to show both locations
        if (mapRef.current) {
          mapRef.current.fitToCoordinates(
            [
              coords,
              { latitude: destination.lat, longitude: destination.lng },
            ],
            {
              edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
              animated: true,
            }
          );
        }

        // Draw simple straight line (in production, use Google Directions API)
        setRouteCoordinates([
          coords,
          { latitude: destination.lat, longitude: destination.lng },
        ]);
      } catch (error) {
        console.error("Failed to start location tracking:", error);
        setLoading(false);
      }
    };

    startTracking();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [destination]);

  const handleNavigate = () => {
    // Open in native maps app
    const scheme = Platform.select({ ios: "maps:", android: "geo:" });
    const url = Platform.select({
      ios: `maps:?daddr=${destination.lat},${destination.lng}`,
      android: `geo:${destination.lat},${destination.lng}?q=${destination.lat},${destination.lng}`,
    });

    if (url) {
      Linking.openURL(url);
    }

    if (onNavigatePress) {
      onNavigatePress();
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  if (!currentLocation) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Unable to get your location</Text>
        <Text style={styles.errorSubtext}>Please enable location permissions</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
        showsMyLocationButton
        showsCompass
      >
        {/* Destination marker */}
        <Marker
          coordinate={{ latitude: destination.lat, longitude: destination.lng }}
          title="Delivery Location"
          description={destination.address}
          pinColor="#EF4444"
        />

        {/* Route line */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#2563EB"
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* Navigate button */}
      <View style={styles.navigateContainer}>
        <Pressable style={styles.navigateButton} onPress={handleNavigate}>
          <Text style={styles.navigateIcon}>🧭</Text>
          <Text style={styles.navigateText}>Navigate</Text>
        </Pressable>
      </View>

      {/* Distance info (placeholder - would calculate in production) */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>📍 {destination.address}</Text>
      </View>
    </View>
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6B7280",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#EF4444",
    textAlign: "center",
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  navigateContainer: {
    position: "absolute",
    bottom: 80,
    right: 20,
  },
  navigateButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  navigateIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  navigateText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  infoContainer: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: "#374151",
  },
});

