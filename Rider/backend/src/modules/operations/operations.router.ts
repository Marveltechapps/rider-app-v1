import { Router } from "express";
import { z } from "zod";
import * as operationsService from "./operations.service.js";
import { authenticate, AuthenticatedRequest } from "../../middleware/authenticate.js";

export const operationsRouter = Router();

const inventoryQuerySchema = z.object({
  warehouseCode: z.string().optional(),
  status: z.enum(["available", "low", "reserved", "damaged", "all"]).optional(),
});

const updateInventorySchema = z.object({
  status: z.enum(["available", "low", "reserved", "damaged"]).optional(),
  quantityAvailable: z.number().min(0).optional(),
  quantityReserved: z.number().min(0).optional(),
});

// Get inventory items
operationsRouter.get("/inventory", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const query = inventoryQuerySchema.parse(req.query);
    const items = await operationsService.getInventory(query);
    res.json({ items });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.flatten() });
      return;
    }
    console.error("Failed to fetch inventory:", error);
    res.status(500).json({ error: "Failed to fetch inventory" });
  }
});

// Get inventory item by ID
operationsRouter.get("/inventory/:id", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const item = await operationsService.getInventoryItem(req.params.id);
    res.json({ item });
  } catch (error) {
    if (error instanceof Error && error.message === "Inventory item not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    console.error("Failed to fetch inventory item:", error);
    res.status(500).json({ error: "Failed to fetch inventory item" });
  }
});

// Update inventory item
operationsRouter.patch("/inventory/:id", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = updateInventorySchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  try {
    const item = await operationsService.updateInventoryItem(req.params.id, parseResult.data);
    res.json({ item });
  } catch (error) {
    if (error instanceof Error && error.message === "Inventory item not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    console.error("Failed to update inventory item:", error);
    res.status(500).json({ error: "Failed to update inventory item" });
  }
});

// Get fulfillment tasks
operationsRouter.get("/fulfillment", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const warehouseCode = typeof req.query.warehouseCode === "string" ? req.query.warehouseCode : undefined;
    const tasks = await operationsService.getFulfillmentTasks(warehouseCode);
    res.json({ tasks });
  } catch (error) {
    console.error("Failed to fetch fulfillment tasks:", error);
    res.status(500).json({ error: "Failed to fetch fulfillment tasks" });
  }
});

// Advance fulfillment task
operationsRouter.post("/fulfillment/:id/advance", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const task = await operationsService.advanceFulfillmentTask(req.params.id);
    res.json({ task });
  } catch (error) {
    if (error instanceof Error) {
      const statusCode = error.message.includes("not found") ? 404 : 400;
      res.status(statusCode).json({ error: error.message });
      return;
    }
    console.error("Failed to advance fulfillment task:", error);
    res.status(500).json({ error: "Failed to advance fulfillment task" });
  }
});

// Get warehouses summary
operationsRouter.get("/warehouses", authenticate, async (_req: AuthenticatedRequest, res) => {
  try {
    const warehouses = await operationsService.getWarehouses();
    res.json({ warehouses });
  } catch (error) {
    console.error("Failed to fetch warehouses:", error);
    res.status(500).json({ error: "Failed to fetch warehouses" });
  }
});

