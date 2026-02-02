export interface PricingFactors {
  basePrice: number;
  distance: number; // km
  demandLevel: number; // 0-1 (0 = low, 1 = high)
  timeOfDay: "peak" | "normal" | "off-peak";
  riderAvailability: number; // 0-1 (0 = many available, 1 = few available)
  zoneMultiplier?: number;
}

export interface DynamicPrice {
  basePrice: number;
  distanceFee: number;
  demandMultiplier: number;
  timeMultiplier: number;
  availabilityMultiplier: number;
  zoneMultiplier: number;
  totalPrice: number;
  breakdown: {
    base: number;
    distance: number;
    surge: number;
    zone: number;
  };
}

/**
 * Dynamic pricing service for surge pricing
 */
export class PricingService {
  private readonly BASE_DELIVERY_FEE = 30; // Base delivery fee in INR
  private readonly DISTANCE_RATE = 2; // Per km rate
  private readonly MAX_SURGE_MULTIPLIER = 3.0; // Maximum 3x surge
  private readonly MIN_SURGE_MULTIPLIER = 1.0;

  /**
   * Calculate dynamic price based on various factors
   */
  calculateDynamicPrice(factors: PricingFactors): DynamicPrice {
    // Base price
    const basePrice = factors.basePrice || this.BASE_DELIVERY_FEE;

    // Distance fee
    const distanceFee = factors.distance * this.DISTANCE_RATE;

    // Demand multiplier (0.5 to 2.0 based on demand level)
    const demandMultiplier = 0.5 + factors.demandLevel * 1.5;
    const cappedDemandMultiplier = Math.min(
      this.MAX_SURGE_MULTIPLIER,
      Math.max(this.MIN_SURGE_MULTIPLIER, demandMultiplier)
    );

    // Time of day multiplier
    const timeMultiplier = this.getTimeMultiplier(factors.timeOfDay);

    // Rider availability multiplier (inverse: fewer riders = higher price)
    const availabilityMultiplier = 1.0 + (1.0 - factors.riderAvailability) * 0.5;

    // Zone multiplier (if applicable)
    const zoneMultiplier = factors.zoneMultiplier || 1.0;

    // Calculate surge (demand + time + availability)
    const surgeMultiplier = cappedDemandMultiplier * timeMultiplier * availabilityMultiplier;

    // Calculate total
    const baseTotal = basePrice + distanceFee;
    const surgeAmount = baseTotal * (surgeMultiplier - 1.0);
    const zoneAmount = baseTotal * (zoneMultiplier - 1.0);
    const totalPrice = baseTotal + surgeAmount + zoneAmount;

    return {
      basePrice,
      distanceFee,
      demandMultiplier: cappedDemandMultiplier,
      timeMultiplier,
      availabilityMultiplier,
      zoneMultiplier,
      totalPrice: Math.round(totalPrice * 100) / 100, // Round to 2 decimal places
      breakdown: {
        base: basePrice,
        distance: distanceFee,
        surge: surgeAmount,
        zone: zoneAmount,
      },
    };
  }

  /**
   * Get time-based multiplier
   */
  private getTimeMultiplier(timeOfDay: "peak" | "normal" | "off-peak"): number {
    switch (timeOfDay) {
      case "peak":
        return 1.5; // 50% increase during peak hours
      case "off-peak":
        return 0.8; // 20% discount during off-peak
      case "normal":
      default:
        return 1.0;
    }
  }

  /**
   * Calculate demand level based on order volume and rider count
   */
  calculateDemandLevel(
    activeOrders: number,
    availableRiders: number
  ): number {
    if (availableRiders === 0) {
      return 1.0; // Maximum demand if no riders available
    }

    const ratio = activeOrders / availableRiders;
    
    // Normalize to 0-1 range
    // If ratio > 2 (2 orders per rider), demand is high
    if (ratio >= 2) {
      return 1.0;
    } else if (ratio >= 1) {
      return 0.5 + (ratio - 1) * 0.5; // 0.5 to 1.0
    } else {
      return ratio * 0.5; // 0 to 0.5
    }
  }

  /**
   * Get time of day category
   */
  getTimeOfDay(): "peak" | "normal" | "off-peak" {
    const hour = new Date().getHours();
    
    // Peak hours: 7-9 AM, 12-2 PM, 6-9 PM
    if ((hour >= 7 && hour < 9) || (hour >= 12 && hour < 14) || (hour >= 18 && hour < 21)) {
      return "peak";
    }
    
    // Off-peak: 11 PM - 6 AM
    if (hour >= 23 || hour < 6) {
      return "off-peak";
    }
    
    return "normal";
  }
}

// Export singleton instance
export const pricingService = new PricingService();

