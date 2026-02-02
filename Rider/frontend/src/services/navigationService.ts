import * as Location from 'expo-location';
import { directionsService, RouteInfo, RouteStep, LatLng } from './directionsService';

export interface NavigationState {
  isNavigating: boolean;
  currentRoute: RouteInfo | null;
  currentStep: RouteStep | null;
  stepIndex: number;
  distanceToNextTurn: number;
  currentLocation: LatLng | null;
  destination: LatLng | null;
  hasArrived: boolean;
}

type NavigationCallback = (state: NavigationState) => void;

class NavigationService {
  private state: NavigationState = {
    isNavigating: false,
    currentRoute: null,
    currentStep: null,
    stepIndex: 0,
    distanceToNextTurn: 0,
    currentLocation: null,
    destination: null,
    hasArrived: false,
  };

  private locationSubscription: Location.LocationSubscription | null = null;
  private callback: NavigationCallback | null = null;

  /**
   * Start navigation to destination
   */
  async startNavigation(
    destination: LatLng,
    callback: NavigationCallback
  ): Promise<void> {
    try {
      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const currentLocation = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };

      // Get route
      const routes = await directionsService.getDirections(
        currentLocation,
        destination,
        {
          mode: 'driving',
          alternatives: true,
          avoid: [],
          trafficModel: 'best_guess',
        }
      );

      if (routes.length === 0) {
        throw new Error('No routes found');
      }

      // Use first route (best route)
      const route = routes[0];

      this.state = {
        isNavigating: true,
        currentRoute: route,
        currentStep: route.steps[0] || null,
        stepIndex: 0,
        distanceToNextTurn: route.steps[0]?.distance || 0,
        currentLocation,
        destination,
        hasArrived: false,
      };

      this.callback = callback;
      this.callback(this.state);

      // Start location tracking
      await this.startLocationTracking();
    } catch (error) {
      console.error('Failed to start navigation:', error);
      throw error;
    }
  }

  /**
   * Stop navigation
   */
  stopNavigation(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }

    this.state = {
      isNavigating: false,
      currentRoute: null,
      currentStep: null,
      stepIndex: 0,
      distanceToNextTurn: 0,
      currentLocation: null,
      destination: null,
      hasArrived: false,
    };

    this.callback = null;
  }

  /**
   * Start tracking location during navigation
   */
  private async startLocationTracking(): Promise<void> {
    this.locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000, // Every 2 seconds
        distanceInterval: 10, // Or every 10 meters
      },
      (location) => {
        this.updateNavigationState({
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        });
      }
    );
  }

  /**
   * Update navigation state based on new location
   */
  private updateNavigationState(newLocation: LatLng): void {
    if (!this.state.currentRoute || !this.state.destination) return;

    this.state.currentLocation = newLocation;

    // Check if arrived at destination
    const distanceToDestination = directionsService.calculateDistance(
      newLocation,
      this.state.destination
    );

    if (distanceToDestination < 50) {
      // Within 50 meters of destination
      this.state.hasArrived = true;
      this.callback?.(this.state);
      return;
    }

    // Update current step
    if (this.state.currentStep) {
      const distanceToStepEnd = directionsService.calculateDistance(
        newLocation,
        this.state.currentStep.endLocation
      );

      this.state.distanceToNextTurn = distanceToStepEnd;

      // Check if passed current step (within 20 meters)
      if (distanceToStepEnd < 20) {
        // Move to next step
        const nextStepIndex = this.state.stepIndex + 1;
        
        if (nextStepIndex < this.state.currentRoute.steps.length) {
          this.state.stepIndex = nextStepIndex;
          this.state.currentStep = this.state.currentRoute.steps[nextStepIndex];
          this.state.distanceToNextTurn = this.state.currentStep.distance;
        }
      }
    }

    // Check if off route (more than 100 meters from any step)
    if (this.isOffRoute(newLocation)) {
      this.recalculateRoute(newLocation);
    }

    this.callback?.(this.state);
  }

  /**
   * Check if rider is off route
   */
  private isOffRoute(location: LatLng): boolean {
    if (!this.state.currentRoute) return false;

    // Check distance to all steps
    for (const step of this.state.currentRoute.steps) {
      const distToStart = directionsService.calculateDistance(location, step.startLocation);
      const distToEnd = directionsService.calculateDistance(location, step.endLocation);

      if (distToStart < 100 || distToEnd < 100) {
        return false; // On route
      }
    }

    return true; // Off route
  }

  /**
   * Recalculate route from current location
   */
  private async recalculateRoute(currentLocation: LatLng): Promise<void> {
    if (!this.state.destination) return;

    try {
      console.log('🔄 Recalculating route...');
      
      const routes = await directionsService.getDirections(
        currentLocation,
        this.state.destination,
        {
          mode: 'driving',
          alternatives: false,
          trafficModel: 'best_guess',
        }
      );

      if (routes.length > 0) {
        this.state.currentRoute = routes[0];
        this.state.currentStep = routes[0].steps[0];
        this.state.stepIndex = 0;
        this.state.distanceToNextTurn = routes[0].steps[0]?.distance || 0;
        
        this.callback?.(this.state);
      }
    } catch (error) {
      console.error('Failed to recalculate route:', error);
    }
  }

  /**
   * Get current navigation state
   */
  getState(): NavigationState {
    return { ...this.state };
  }

  /**
   * Get remaining distance to destination
   */
  getRemainingDistance(): number {
    if (!this.state.currentRoute || !this.state.currentLocation || !this.state.destination) {
      return 0;
    }

    // Calculate remaining distance based on current step index
    let remaining = 0;
    
    for (let i = this.state.stepIndex; i < this.state.currentRoute.steps.length; i++) {
      remaining += this.state.currentRoute.steps[i].distance;
    }

    return remaining;
  }

  /**
   * Get ETA to destination
   */
  getETA(): Date | null {
    if (!this.state.currentRoute) return null;

    // Calculate remaining time based on current step
    let remainingSeconds = 0;
    
    for (let i = this.state.stepIndex; i < this.state.currentRoute.steps.length; i++) {
      remainingSeconds += this.state.currentRoute.steps[i].duration;
    }

    return directionsService.getETA(remainingSeconds);
  }

  /**
   * Get formatted next instruction
   */
  getNextInstruction(): string {
    if (!this.state.currentStep) {
      return 'Calculating route...';
    }

    const distance = directionsService.formatDistance(this.state.distanceToNextTurn);
    return `In ${distance}, ${this.state.currentStep.instruction}`;
  }
}

export const navigationService = new NavigationService();

