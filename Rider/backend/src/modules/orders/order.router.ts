import { Router } from "express";
import { z } from "zod";
import * as orderService from "./order.service.js";
import { authenticate, AuthenticatedRequest } from "../../middleware/authenticate.js";

const proofOfDeliverySchema = z.object({
  type: z.enum(["otp", "signature", "photo"]),
  value: z.string(),
}).optional();

export const orderRouter = Router();

// Get order by ID
orderRouter.get("/:orderId", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const order = await orderService.getOrderById(req.params.orderId);

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    // Verify rider owns this order
    if (!req.user || order.riderAssignment?.riderId !== req.user.id) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    res.json({ order });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

// List all orders (admin endpoint - filtered by riderId)
orderRouter.get("/admin/orders", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const filters: any = {
      riderId: req.user.id, // Only get orders for this rider
    };

    if (req.query.status) {
      filters.status = req.query.status;
    }

    if (req.query.warehouseCode) {
      filters.warehouseCode = req.query.warehouseCode;
    }

    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

    const orders = await orderService.listOrders({ ...filters, limit });
    res.json({ orders, count: orders.length });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Mark order as picked
orderRouter.post("/:orderId/pick", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const order = await orderService.markOrderPicked(req.params.orderId, req.user.id);

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json({ order });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Failed to mark order as picked" });
    }
  }
});

// Mark order as out for delivery
orderRouter.post("/:orderId/out-for-delivery", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const order = await orderService.markOrderOutForDelivery(req.params.orderId, req.user.id);

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json({ order });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Failed to update order status" });
    }
  }
});

// Mark order as delivered
orderRouter.post("/:orderId/deliver", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parseResult = proofOfDeliverySchema.safeParse(req.body);

  try {
    const order = await orderService.markOrderDelivered(
      req.params.orderId,
      req.user.id,
      parseResult.success ? parseResult.data : undefined
    );

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json({ order });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Failed to mark order as delivered" });
    }
  }
});

// Accept order assignment
orderRouter.post("/:orderId/accept", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const order = await orderService.acceptOrder(req.params.orderId, req.user.id);

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json({ order });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Failed to accept order" });
    }
  }
});

// Reject order assignment
orderRouter.post("/:orderId/reject", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const reason = typeof req.body.reason === "string" ? req.body.reason : undefined;
    const order = await orderService.rejectOrder(req.params.orderId, req.user.id, reason);

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json({ order });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Failed to reject order" });
    }
  }
});

