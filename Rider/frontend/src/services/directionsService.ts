import Constants from 'expo-constants';

const GOOGLE_MAPS_API_KEY =
  Constants.expoConfig?.extra?.googleMapsApiKey ||
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
  '';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface RouteStep {
  instruction: string;
  distance: number; // meters
  duration: number; // seconds
  startLocation: LatLng;
  endLocation: LatLng;
  polyline: string;
  maneuver?: string;
}

export interface RouteInfo {
  distance: number; // meters
  duration: number; // seconds
  durationInTraffic?: number; // seconds
  steps: RouteStep[];
  polyline: string;
  bounds: {
    northeast: LatLng;
    southwest: LatLng;
  };
  summary: string;
  warnings: string[];
}

class DirectionsService {
  /**
   * Get directions from origin to destination
   */
  async getDirections(
    origin: LatLng,
    destination: LatLng,
    options?: {
      mode?: 'driving' | 'walking' | 'bicycling' | 'transit';
      alternatives?: boolean;
      avoid?: ('tolls' | 'highways' | 'ferries')[];
      trafficModel?: 'best_guess' | 'pessimistic' | 'optimistic';
    }
  ): Promise<RouteInfo[]> {
    const { mode = 'driving', alternatives = true, avoid = [], trafficModel = 'best_guess' } = options || {};

    const params = new URLSearchParams({
      origin: `${origin.lat},${origin.lng}`,
      destination: `${destination.lat},${destination.lng}`,
      mode,
      alternatives: alternatives.toString(),
      departure_time: 'now',
      traffic_model: trafficModel,
      key: GOOGLE_MAPS_API_KEY,
    });

    if (avoid.length > 0) {
      params.append('avoid', avoid.join('|'));
    }

    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/directions/json?${params.toString()}`
      );

      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(data.error_message || `Directions API error: ${data.status}`);
      }

      return data.routes.map((route: any) => this.parseRoute(route));
    } catch (error) {
      console.error('Failed to get directions:', error);
      throw error;
    }
  }

  /**
   * Parse route from Google Directions API response
   */
  private parseRoute(route: any): RouteInfo {
    const leg = route.legs[0]; // Single leg for rider deliveries

    const steps: RouteStep[] = leg.steps.map((step: any) => ({
      instruction: step.html_instructions.replace(/<[^>]*>/g, ''),
      distance: step.distance.value,
      duration: step.duration.value,
      startLocation: step.start_location,
      endLocation: step.end_location,
      polyline: step.polyline.points,
      maneuver: step.maneuver,
    }));

    return {
      distance: leg.distance.value,
      duration: leg.duration.value,
      durationInTraffic: leg.duration_in_traffic?.value,
      steps,
      polyline: route.overview_polyline.points,
      bounds: route.bounds,
      summary: route.summary,
      warnings: route.warnings || [],
    };
  }

  /**
   * Decode polyline string to coordinates
   */
  decodePolyline(encoded: string): LatLng[] {
    const points: LatLng[] = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
      let b: number;
      let shift = 0;
      let result = 0;

      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lat += dlat;

      shift = 0;
      result = 0;

      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lng += dlng;

      points.push({
        lat: lat / 1e5,
        lng: lng / 1e5,
      });
    }

    return points;
  }

  /**
   * Calculate distance between two points (Haversine formula)
   */
  calculateDistance(point1: LatLng, point2: LatLng): number {
    const R = 6371e3; // Earth radius in meters
    const φ1 = (point1.lat * Math.PI) / 180;
    const φ2 = (point2.lat * Math.PI) / 180;
    const Δφ = ((point2.lat - point1.lat) * Math.PI) / 180;
    const Δλ = ((point2.lng - point1.lng) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Format distance for display
   */
  formatDistance(meters: number): string {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  }

  /**
   * Format duration for display
   */
  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  /**
   * Get ETA from duration
   */
  getETA(seconds: number): Date {
    return new Date(Date.now() + seconds * 1000);
  }
}

export const directionsService = new DirectionsService();

