import { apiClient } from "./apiClient";

export type InventoryStatus = "available" | "low" | "reserved" | "damaged";

export type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  batch?: string;
  quantityAvailable: number;
  quantityReserved: number;
  warehouseCode: string;
  temperatureBand?: string;
  lastUpdated: string;
  status: InventoryStatus;
};

export type FulfillmentTask = {
  id: string;
  orderId: string;
  type: "pickup" | "pack" | "handoff" | "delivery";
  priority: "high" | "medium" | "low";
  status: "pending" | "in_progress" | "blocked" | "complete";
  etaMinutes: number;
  customerName: string;
  addressSummary: string;
  warehouseCode: string;
  notes?: string;
};

export type WarehouseSummary = {
  code: string;
  name: string;
  region: string;
  utilization: number;
  activeRiders: number;
  openTasks: number;
  inventoryHealth: {
    totalSkus: number;
    lowStock: number;
    damaged: number;
  };
};

type InventoryQuery = {
  warehouseCode?: string;
  status?: InventoryStatus | "all";
};

const mockInventory: InventoryItem[] = [
  {
    id: "demo-1",
    sku: "SKU-ICE-42",
    name: "Insulated Grocery Tote",
    batch: "B-204",
    quantityAvailable: 24,
    quantityReserved: 4,
    warehouseCode: "wh-blr-hsr",
    temperatureBand: "Ambient",
    lastUpdated: new Date().toISOString(),
    status: "available",
  },
  {
    id: "demo-2",
    sku: "SKU-DAIRY-07",
    name: "Fresh Milk Packets",
    batch: "DA-8821",
    quantityAvailable: 6,
    quantityReserved: 2,
    warehouseCode: "wh-blr-hsr",
    temperatureBand: "Cold Chain",
    lastUpdated: new Date().toISOString(),
    status: "low",
  },
  {
    id: "demo-3",
    sku: "SKU-BEAN-11",
    name: "Coffee Beans 1kg",
    batch: "CB-332",
    quantityAvailable: 18,
    quantityReserved: 1,
    warehouseCode: "wh-blr-heb",
    temperatureBand: "Ambient",
    lastUpdated: new Date().toISOString(),
    status: "reserved",
  },
];

const mockTasks: FulfillmentTask[] = [
  {
    id: "task-1",
    orderId: "ORD-2911",
    type: "pickup",
    priority: "high",
    status: "pending",
    etaMinutes: 5,
    customerName: "Anita Sharma",
    addressSummary: "HSR Layout, 19th Main",
    warehouseCode: "wh-blr-hsr",
    notes: "Customer requested contactless drop",
  },
  {
    id: "task-2",
    orderId: "ORD-2810",
    type: "delivery",
    priority: "medium",
    status: "in_progress",
    etaMinutes: 18,
    customerName: "John Mathew",
    addressSummary: "Koramangala 5th Block",
    warehouseCode: "wh-blr-hsr",
  },
  {
    id: "task-3",
    orderId: "ORD-3001",
    type: "handoff",
    priority: "low",
    status: "pending",
    etaMinutes: 25,
    customerName: "Warehouse Team",
    addressSummary: "Multi-warehouse shuttle",
    warehouseCode: "wh-blr-heb",
    notes: "Move ambient totes to Hebbal",
  },
];

const mockWarehouses: WarehouseSummary[] = [
  {
    code: "wh-blr-hsr",
    name: "HSR Express Hub",
    region: "South Bengaluru",
    utilization: 0.72,
    activeRiders: 18,
    openTasks: 26,
    inventoryHealth: {
      totalSkus: 420,
      lowStock: 12,
      damaged: 3,
    },
  },
  {
    code: "wh-blr-heb",
    name: "Hebbal Micro-Fulfillment",
    region: "North Bengaluru",
    utilization: 0.58,
    activeRiders: 9,
    openTasks: 14,
    inventoryHealth: {
      totalSkus: 310,
      lowStock: 9,
      damaged: 2,
    },
  },
  {
    code: "wh-blr-wfd",
    name: "Whitefield Dark Store",
    region: "East Bengaluru",
    utilization: 0.81,
    activeRiders: 22,
    openTasks: 33,
    inventoryHealth: {
      totalSkus: 510,
      lowStock: 28,
      damaged: 5,
    },
  },
];

const isDevelopment = __DEV__ || process.env.NODE_ENV === 'development';

const safelyCallApi = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    if (isDevelopment) {
      console.warn("[operationsService] Falling back to mock data (DEV ONLY)", error);
      return fallback;
    } else {
      console.error("[operationsService] API call failed in production", error);
      throw error; // Don't use mock data in production
    }
  }
};

const operationsService = {
  async getInventory(params: InventoryQuery = {}): Promise<InventoryItem[]> {
    const query = new URLSearchParams();
    if (params.warehouseCode) {
      query.append("warehouseCode", params.warehouseCode);
    }
    if (params.status && params.status !== "all") {
      query.append("status", params.status);
    }

    const endpoint =
      query.toString().length > 0
        ? `/api/operations/inventory?${query.toString()}`
        : "/api/operations/inventory";

    return safelyCallApi(
      () => apiClient.get<{ items: InventoryItem[] }>(endpoint).then((res) => res.items),
      mockInventory.filter((item) => {
        const matchesWarehouse = params.warehouseCode
          ? item.warehouseCode === params.warehouseCode
          : true;
        const matchesStatus =
          !params.status || params.status === "all" ? true : item.status === params.status;
        return matchesWarehouse && matchesStatus;
      })
    );
  },

  async getInventoryItem(id: string): Promise<InventoryItem> {
    return safelyCallApi(
      () => apiClient.get<{ item: InventoryItem }>(`/api/operations/inventory/${id}`).then((res) => res.item),
      mockInventory.find((item) => item.id === id) ?? mockInventory[0]
    );
  },

  async updateInventoryItem(
    id: string,
    updates: Partial<Pick<InventoryItem, "status" | "quantityAvailable" | "quantityReserved">>
  ): Promise<InventoryItem> {
    return safelyCallApi(
      () =>
        apiClient
          .patch<{ item: InventoryItem }>(`/api/operations/inventory/${id}`, updates)
          .then((res) => res.item),
      {
        ...(mockInventory.find((item) => item.id === id) ?? mockInventory[0]),
        ...updates,
        lastUpdated: new Date().toISOString(),
      }
    );
  },

  async getFulfillmentTasks(warehouseCode?: string): Promise<FulfillmentTask[]> {
    const query = warehouseCode ? `?warehouseCode=${warehouseCode}` : "";
    return safelyCallApi(
      () =>
        apiClient
          .get<{ tasks: FulfillmentTask[] }>(`/api/operations/fulfillment${query}`)
          .then((res) => res.tasks),
      mockTasks.filter((task) => (warehouseCode ? task.warehouseCode === warehouseCode : true))
    );
  },

  async advanceFulfillmentTask(id: string): Promise<FulfillmentTask> {
    return safelyCallApi(
      () =>
        apiClient
          .post<{ task: FulfillmentTask }>(`/api/operations/fulfillment/${id}/advance`)
          .then((res) => res.task),
      {
        ...(mockTasks.find((task) => task.id === id) ?? mockTasks[0]),
        status: "in_progress",
      }
    );
  },

  async getWarehouses(): Promise<WarehouseSummary[]> {
    return safelyCallApi(
      () =>
        apiClient.get<{ warehouses: WarehouseSummary[] }>("/api/operations/warehouses").then((res) => res.warehouses),
      mockWarehouses
    );
  },
};

export { operationsService };


