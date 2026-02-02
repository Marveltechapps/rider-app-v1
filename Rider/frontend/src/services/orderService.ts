import Constants from "expo-constants";

const getApiBaseUrl = () => {
  const expoExtra = Constants.expoConfig?.extra as
    | { apiBaseUrl?: string }
    | undefined;
  return (
    expoExtra?.apiBaseUrl ??
    process.env.EXPO_PUBLIC_API_BASE_URL ??
    "http://localhost:5001"
  );
};

export type Order = {
  _id: string;
  orderNumber: string;
  customerPhoneNumber: string;
  warehouseCode: string;
  items: Array<{
    skuId: string;
    productName: string;
    quantity: number;
    unit: string;
    pricePerUnit: number;
    totalPrice: number;
  }>;
  delivery: {
    address: {
      addressLine1: string;
      addressLine2?: string;
      city: string;
      state: string;
      pincode: string;
      landmark?: string;
      coordinates?: {
        lat: number;
        lng: number;
      };
    };
    slot: "asap" | "scheduled";
    scheduledTime?: string;
    instructions?: string;
  };
  payment: {
    method: "cod" | "card" | "upi" | "wallet";
    status: "pending" | "completed" | "failed" | "refunded";
    transactionId?: string;
    amount: number;
  };
  pricing: {
    subtotal: number;
    deliveryFee: number;
    discount: number;
    tax: number;
    total: number;
  };
  status: "placed" | "confirmed" | "assigned" | "picked" | "out_for_delivery" | "delivered" | "cancelled";
  riderAssignment?: {
    riderId: string;
    assignedAt: string;
    acceptedAt?: string;
    pickedAt?: string;
    deliveredAt?: string;
  };
  timeline: Array<{
    status: string;
    timestamp: string;
    note?: string;
  }>;
  createdAt: string;
  updatedAt: string;
};

const apiCall = async (
  endpoint: string,
  options: RequestInit = {},
  token?: string
): Promise<Response> => {
  const baseUrl = getApiBaseUrl();
  return fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
};

export const getRiderOrders = async (
  riderId: string,
  token: string,
  status?: string
): Promise<Order[]> => {
  const query = status ? `?riderId=${riderId}&status=${status}` : `?riderId=${riderId}`;
  const response = await apiCall(`/api/admin/orders${query}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }, token);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const status = response.status;
    
    console.error("[OrderService] Failed to fetch orders", {
      status,
      code: errorData.code,
      error: errorData.error,
      path: errorData.path,
    });
    
    if (status === 401) {
      throw new Error("Authentication failed. Please login again.");
    } else if (status === 403) {
      throw new Error("Access denied. You don't have permission to view orders.");
    } else if (status === 404) {
      throw new Error("Orders endpoint not found. Please check your connection.");
    } else if (status >= 500) {
      throw new Error("Server error. Please try again later.");
    } else {
      throw new Error(errorData.error || `Failed to fetch orders (${status})`);
    }
  }

  const data = await response.json();
  return data.orders.filter((order: Order) => 
    order.riderAssignment?.riderId === riderId
  );
};

export const markOrderPicked = async (
  orderId: string,
  token: string
): Promise<Order> => {
  const response = await apiCall(`/api/orders/${orderId}/pick`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }, token);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const status = response.status;
    
    console.error("[OrderService] Failed to mark order as picked", {
      orderId,
      status,
      code: errorData.code,
      error: errorData.error,
    });
    
    if (status === 404) {
      throw new Error("Order not found.");
    } else if (status === 400) {
      throw new Error(errorData.error || "Invalid request. Please check the order status.");
    } else {
      throw new Error(errorData.error || `Failed to mark order as picked (${status})`);
    }
  }

  const data = await response.json();
  return data.order;
};

export const markOrderOutForDelivery = async (
  orderId: string,
  token: string
): Promise<Order> => {
  const response = await apiCall(`/api/orders/${orderId}/out-for-delivery`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }, token);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const status = response.status;
    
    console.error("[OrderService] Failed to update order status", {
      orderId,
      status,
      code: errorData.code,
      error: errorData.error,
    });
    
    if (status === 404) {
      throw new Error("Order not found.");
    } else if (status === 400) {
      throw new Error(errorData.error || "Invalid request. Order must be picked first.");
    } else {
      throw new Error(errorData.error || `Failed to update order status (${status})`);
    }
  }

  const data = await response.json();
  return data.order;
};

export const markOrderDelivered = async (
  orderId: string,
  token: string,
  proofOfDelivery?: {
    type: "otp" | "signature" | "photo";
    value: string;
  }
): Promise<Order> => {
  const response = await apiCall(`/api/orders/${orderId}/deliver`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(proofOfDelivery || {}),
  }, token);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const status = response.status;
    
    console.error("[OrderService] Failed to mark order as delivered", {
      orderId,
      status,
      code: errorData.code,
      error: errorData.error,
    });
    
    if (status === 404) {
      throw new Error("Order not found.");
    } else if (status === 400) {
      throw new Error(errorData.error || "Invalid request. Please check the order status.");
    } else {
      throw new Error(errorData.error || `Failed to mark order as delivered (${status})`);
    }
  }

  const data = await response.json();
  return data.order;
};

export const getOrderById = async (orderId: string, token: string): Promise<Order> => {
  const response = await apiCall(`/api/orders/${orderId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }, token);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const status = response.status;
    
    console.error("[OrderService] Failed to fetch order", {
      orderId,
      status,
      code: errorData.code,
      error: errorData.error,
    });
    
    if (status === 404) {
      throw new Error("Order not found.");
    } else if (status === 403) {
      throw new Error("Access denied. You don't have permission to view this order.");
    } else {
      throw new Error(errorData.error || `Failed to fetch order (${status})`);
    }
  }

  const data = await response.json();
  return data.order;
};

