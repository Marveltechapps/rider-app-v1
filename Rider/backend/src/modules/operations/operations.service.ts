import { InventoryItem } from "../../models/Inventory.js";
import { Warehouse } from "../../models/Warehouse.js";
import { FulfillmentTask } from "../../models/FulfillmentTask.js";
import { Rider } from "../../models/Rider.js";

export type InventoryQuery = {
  warehouseCode?: string;
  status?: "available" | "low" | "reserved" | "damaged" | "all";
};

export const getInventory = async (query: InventoryQuery = {}) => {
  const filter: any = {};

  if (query.warehouseCode) {
    filter.warehouseCode = query.warehouseCode;
  }

  if (query.status && query.status !== "all") {
    filter.status = query.status;
  }

  const items = await InventoryItem.find(filter).sort({ lastUpdated: -1 }).lean();

  return items.map((item) => ({
    id: item._id.toString(),
    sku: item.sku,
    name: item.name,
    batch: item.batch,
    quantityAvailable: item.quantityAvailable,
    quantityReserved: item.quantityReserved,
    warehouseCode: item.warehouseCode,
    temperatureBand: item.temperatureBand,
    lastUpdated: item.lastUpdated.toISOString(),
    status: item.status,
  }));
};

export const getInventoryItem = async (id: string) => {
  const item = await InventoryItem.findById(id).lean();

  if (!item) {
    throw new Error("Inventory item not found");
  }

  return {
    id: item._id.toString(),
    sku: item.sku,
    name: item.name,
    batch: item.batch,
    quantityAvailable: item.quantityAvailable,
    quantityReserved: item.quantityReserved,
    warehouseCode: item.warehouseCode,
    temperatureBand: item.temperatureBand,
    lastUpdated: item.lastUpdated.toISOString(),
    status: item.status,
  };
};

export const updateInventoryItem = async (
  id: string,
  updates: {
    status?: "available" | "low" | "reserved" | "damaged";
    quantityAvailable?: number;
    quantityReserved?: number;
  }
) => {
  const updateData: any = {
    ...updates,
    lastUpdated: new Date(),
  };

  const item = await InventoryItem.findByIdAndUpdate(id, updateData, { new: true }).lean();

  if (!item) {
    throw new Error("Inventory item not found");
  }

  return {
    id: item._id.toString(),
    sku: item.sku,
    name: item.name,
    batch: item.batch,
    quantityAvailable: item.quantityAvailable,
    quantityReserved: item.quantityReserved,
    warehouseCode: item.warehouseCode,
    temperatureBand: item.temperatureBand,
    lastUpdated: item.lastUpdated.toISOString(),
    status: item.status,
  };
};

export const getFulfillmentTasks = async (warehouseCode?: string) => {
  const filter: any = {
    status: { $in: ["pending", "in_progress", "blocked"] },
  };

  if (warehouseCode) {
    filter.warehouseCode = warehouseCode;
  }

  const tasks = await FulfillmentTask.find(filter)
    .sort({ priority: 1, createdAt: 1 })
    .lean();

  return tasks.map((task) => ({
    id: task._id.toString(),
    orderId: task.orderId,
    type: task.type,
    priority: task.priority,
    status: task.status,
    etaMinutes: task.etaMinutes,
    customerName: task.customerName,
    addressSummary: task.addressSummary,
    warehouseCode: task.warehouseCode,
    notes: task.notes,
  }));
};

export const advanceFulfillmentTask = async (id: string) => {
  const task = await FulfillmentTask.findById(id).lean();

  if (!task) {
    throw new Error("Fulfillment task not found");
  }

  let newStatus: "pending" | "in_progress" | "blocked" | "complete";

  switch (task.status) {
    case "pending":
      newStatus = "in_progress";
      break;
    case "in_progress":
    case "blocked":
      newStatus = "complete";
      break;
    default:
      throw new Error("Task is already complete");
  }

  const updateData: any = {
    status: newStatus,
  };

  if (newStatus === "in_progress" && !task.startedAt) {
    updateData.startedAt = new Date();
  }

  if (newStatus === "complete") {
    updateData.completedAt = new Date();
  }

  const updated = await FulfillmentTask.findByIdAndUpdate(id, updateData, { new: true }).lean();

  if (!updated) {
    throw new Error("Failed to update task");
  }

  return {
    id: updated._id.toString(),
    orderId: updated.orderId,
    type: updated.type,
    priority: updated.priority,
    status: updated.status,
    etaMinutes: updated.etaMinutes,
    customerName: updated.customerName,
    addressSummary: updated.addressSummary,
    warehouseCode: updated.warehouseCode,
    notes: updated.notes,
  };
};

export const getWarehouses = async () => {
  const warehouses = await Warehouse.find({ isActive: true }).lean();

  const summaries = await Promise.all(
    warehouses.map(async (warehouse) => {
      const [inventoryStats, activeRiders, openTasks] = await Promise.all([
        InventoryItem.aggregate([
          { $match: { warehouseCode: warehouse.code } },
          {
            $group: {
              _id: null,
              totalSkus: { $sum: 1 },
              lowStock: {
                $sum: { $cond: [{ $eq: ["$status", "low"] }, 1, 0] },
              },
              damaged: {
                $sum: { $cond: [{ $eq: ["$status", "damaged"] }, 1, 0] },
              },
            },
          },
        ]),
        Rider.countDocuments({
          "currentShift.warehouseCode": warehouse.code,
          availability: { $in: ["available", "busy"] },
        }),
        FulfillmentTask.countDocuments({
          warehouseCode: warehouse.code,
          status: { $in: ["pending", "in_progress", "blocked"] },
        }),
      ]);

      const stats = inventoryStats[0] || { totalSkus: 0, lowStock: 0, damaged: 0 };

      return {
        code: warehouse.code,
        name: warehouse.name,
        region: warehouse.region,
        utilization: warehouse.capacity.total > 0 
          ? warehouse.capacity.used / warehouse.capacity.total 
          : 0,
        activeRiders,
        openTasks,
        inventoryHealth: {
          totalSkus: stats.totalSkus,
          lowStock: stats.lowStock,
          damaged: stats.damaged,
        },
      };
    })
  );

  return summaries;
};

