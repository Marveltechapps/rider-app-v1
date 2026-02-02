import { webSocketService } from "../websocket/websocket.service.js";
import { Order } from "../../models/Order.js";
import { Rider } from "../../models/Rider.js";

export interface LocationUpdate {
  lat: number;
  lng: number;
  timestamp: Date;
}

export interface ETAUpdate {
  orderId: string;
  estimatedArrival: Date;
  distanceRemaining: number;
  currentLocation: {
    lat: number;
    lng: number;
  };
}

/**
 * Update rider location and broadcast to relevant parties
 */
export const updateRiderLocation = async (
  riderId: string,
  location: LocationUpdate
): Promise<void> => {
  // Update rider's current location
  await Rider.findOneAndUpdate(
    { riderId },
    {
      currentLocation: {
        lat: location.lat,
        lng: location.lng,
        updatedAt: location.timestamp,
      },
    }
  );

  // Find active orders for this rider
  const activeOrders = await Order.find({
    "riderAssignment.riderId": riderId,
    status: { $in: ["assigned", "picked", "out_for_delivery"] },
  });

  // Broadcast location update for each active order
  for (const order of activeOrders) {
    const etaUpdate: ETAUpdate = {
      orderId: String(order._id),
      estimatedArrival: new Date(Date.now() + 15 * 60 * 1000), // Placeholder: 15 min ETA
      distanceRemaining: 0, // Would be calculated using routing service
      currentLocation: {
        lat: location.lat,
        lng: location.lng,
      },
    };

    // Send to rider
    webSocketService.notifyOrderUpdate(riderId, {
      type: "location_update",
      orderId: String(order._id),
      location: etaUpdate,
    });

    // TODO: Also send to customer if customer WebSocket is implemented
  }
};

/**
 * Recalculate ETA for an order
 */
export const recalculateETA = async (
  orderId: string,
  currentLocation: { lat: number; lng: number }
): Promise<ETAUpdate | null> => {
  const order = await Order.findById(orderId);
  if (!order || !order.riderAssignment) {
    return null;
  }

  const deliveryLocation = order.delivery.address.coordinates;
  if (!deliveryLocation) {
    return null;
  }

  // Calculate distance (Haversine formula - simplified)
  const distance = calculateDistance(
    currentLocation.lat,
    currentLocation.lng,
    deliveryLocation.lat,
    deliveryLocation.lng
  );

  // Estimate time based on distance (assuming average speed of 30 km/h)
  const estimatedMinutes = (distance / 30) * 60;
  const estimatedArrival = new Date(Date.now() + estimatedMinutes * 60 * 1000);

  const etaUpdate: ETAUpdate = {
    orderId: String(order._id),
    estimatedArrival,
    distanceRemaining: distance,
    currentLocation,
  };

  // Update order with ETA
  if (!order.metadata) {
    order.metadata = {};
  }
  order.metadata.eta = estimatedArrival.toISOString();
  order.metadata.distanceRemaining = distance;
  await order.save();

  // Broadcast ETA update
  webSocketService.notifyOrderUpdate(order.riderAssignment.riderId, {
    type: "eta_update",
    orderId: String(order._id),
    eta: etaUpdate,
  });

  return etaUpdate;
};

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Broadcast delivery status update
 */
export const broadcastDeliveryStatus = async (
  orderId: string,
  status: string,
  riderId: string
): Promise<void> => {
  const order = await Order.findById(orderId);
  if (!order) {
    return;
  }

  // Send status update to rider
  webSocketService.notifyOrderUpdate(riderId, {
    type: "status_update",
    orderId: String(order._id),
    status,
    order: {
      _id: String(order._id),
      orderNumber: order.orderNumber,
      status: order.status,
    },
  });

  // TODO: Also broadcast to customer if customer WebSocket is implemented
};

