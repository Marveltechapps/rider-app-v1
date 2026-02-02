import * as Location from "expo-location";

/**
 * Location tracking service for rider app
 * Handles GPS tracking and periodic location updates to backend
 */

let watchSubscription: Location.LocationSubscription | null = null;
let updateInterval: NodeJS.Timeout | null = null;

interface LocationUpdateCallback {
  (latitude: number, longitude: number): void;
}

/**
 * Start watching location and call callback on updates
 */
export const startLocationTracking = async (
  onLocationUpdate: LocationUpdateCallback,
  intervalMs: number = 10000 // Update every 10 seconds
): Promise<void> => {
  try {
    // Request foreground permission
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    
    if (foregroundStatus !== "granted") {
      throw new Error("Location permission not granted");
    }

    // Request background permission (iOS/Android)
    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    
    if (backgroundStatus !== "granted") {
      console.warn("Background location permission not granted. Location tracking may stop when app is backgrounded.");
    }

    // Start watching position
    watchSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: intervalMs,
        distanceInterval: 50, // Update if moved 50 meters
      },
      (location) => {
        const { latitude, longitude } = location.coords;
        onLocationUpdate(latitude, longitude);
      }
    );

    console.log("✅ Location tracking started");
  } catch (error) {
    console.error("Failed to start location tracking:", error);
    throw error;
  }
};

/**
 * Stop location tracking
 */
export const stopLocationTracking = (): void => {
  if (watchSubscription) {
    watchSubscription.remove();
    watchSubscription = null;
  }

  if (updateInterval) {
    clearInterval(updateInterval);
    updateInterval = null;
  }

  console.log("🛑 Location tracking stopped");
};

/**
 * Get current location once
 */
export const getCurrentLocation = async (): Promise<{
  latitude: number;
  longitude: number;
} | null> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    
    if (status !== "granted") {
      console.warn("Location permission not granted");
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.error("Failed to get current location:", error);
    return null;
  }
};

/**
 * Send location update to backend
 */
export const sendLocationToBackend = async (
  riderId: string,
  latitude: number,
  longitude: number,
  apiBaseUrl: string
): Promise<boolean> => {
  try {
    const response = await fetch(`${apiBaseUrl}/api/delivery/riders/${riderId}/location`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: latitude, lng: longitude }),
    });

    if (!response.ok) {
      const result = await response.json();
      console.error("Failed to send location:", result.error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error sending location to backend:", error);
    return false;
  }
};

// Export singleton service object
export const locationService = {
  startLocationTracking,
  stopLocationTracking,
  getCurrentLocation,
  sendLocationToBackend,
};

