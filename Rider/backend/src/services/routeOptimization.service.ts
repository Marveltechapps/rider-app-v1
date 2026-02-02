export interface Location {
  lat: number;
  lng: number;
}

export interface OrderStop {
  orderId: string;
  location: Location;
  priority: number;
  estimatedTime: number; // minutes
}

export interface OptimizedRoute {
  stops: OrderStop[];
  totalDistance: number; // km
  totalTime: number; // minutes
  route: Location[]; // Polyline points
}

/**
 * Route optimization service using nearest neighbor algorithm
 * For production, consider using more sophisticated algorithms (TSP solvers, OR-Tools)
 */
export class RouteOptimizationService {
  /**
   * Optimize route for multiple stops
   */
  optimizeRoute(
    startLocation: Location,
    stops: OrderStop[]
  ): OptimizedRoute {
    if (stops.length === 0) {
      return {
        stops: [],
        totalDistance: 0,
        totalTime: 0,
        route: [],
      };
    }

    // Sort stops by priority first, then by distance
    const sortedStops = this.nearestNeighborOptimization(startLocation, stops);

    // Calculate total distance and time
    let totalDistance = 0;
    let totalTime = 0;
    const route: Location[] = [startLocation];

    let currentLocation = startLocation;
    for (const stop of sortedStops) {
      const distance = this.calculateDistance(currentLocation, stop.location);
      totalDistance += distance;
      totalTime += stop.estimatedTime + (distance / 30) * 60; // Assuming 30 km/h average speed
      route.push(stop.location);
      currentLocation = stop.location;
    }

    return {
      stops: sortedStops,
      totalDistance,
      totalTime,
      route,
    };
  }

  /**
   * Nearest neighbor algorithm for route optimization
   */
  private nearestNeighborOptimization(
    startLocation: Location,
    stops: OrderStop[]
  ): OrderStop[] {
    const unvisited = [...stops];
    const route: OrderStop[] = [];
    let currentLocation = startLocation;

    while (unvisited.length > 0) {
      // Find nearest unvisited stop
      let nearestIndex = 0;
      let nearestDistance = this.calculateDistance(currentLocation, unvisited[0].location);

      for (let i = 1; i < unvisited.length; i++) {
        const distance = this.calculateDistance(currentLocation, unvisited[i].location);
        // Consider priority: higher priority stops get distance reduction
        const adjustedDistance = distance / (1 + unvisited[i].priority * 0.1);
        
        if (adjustedDistance < nearestDistance) {
          nearestDistance = adjustedDistance;
          nearestIndex = i;
        }
      }

      const nearest = unvisited.splice(nearestIndex, 1)[0];
      route.push(nearest);
      currentLocation = nearest.location;
    }

    return route;
  }

  /**
   * Calculate distance between two points (Haversine formula)
   */
  private calculateDistance(loc1: Location, loc2: Location): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(loc2.lat - loc1.lat);
    const dLon = this.toRad(loc2.lng - loc1.lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(loc1.lat)) *
        Math.cos(this.toRad(loc2.lat)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  /**
   * Estimate delivery time based on distance and traffic
   */
  estimateDeliveryTime(
    distance: number,
    trafficMultiplier: number = 1.0
  ): number {
    const averageSpeed = 30; // km/h
    const baseTime = (distance / averageSpeed) * 60; // minutes
    return Math.ceil(baseTime * trafficMultiplier);
  }
}

// Export singleton instance
export const routeOptimizationService = new RouteOptimizationService();

