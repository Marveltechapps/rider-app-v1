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

export interface Incident {
  _id: string;
  incidentNumber: string;
  riderId: string;
  riderPhoneNumber: string;
  type: "accident" | "customer_issue" | "vehicle_breakdown" | "safety_concern" | "other";
  description: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  photos?: string[];
  status: "pending" | "acknowledged" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  reportedAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  resolution?: string;
}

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

export const incidentService = {
  async createIncident(
    token: string,
    data: {
      type: Incident["type"];
      description: string;
      location?: { lat: number; lng: number; address?: string };
      photos?: string[];
      priority?: Incident["priority"];
    }
  ): Promise<Incident> {
    const response = await apiCall("/api/incidents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }, token);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create incident");
    }

    const result = await response.json();
    return result.incident;
  },

  async getIncidents(token: string, limit: number = 20): Promise<Incident[]> {
    const response = await apiCall(`/api/incidents?limit=${limit}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }, token);

    if (!response.ok) {
      throw new Error("Failed to fetch incidents");
    }

    const data = await response.json();
    return data.incidents || [];
  },

  async getIncidentById(token: string, incidentId: string): Promise<Incident> {
    const response = await apiCall(`/api/incidents/${incidentId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }, token);

    if (!response.ok) {
      throw new Error("Failed to fetch incident");
    }

    const data = await response.json();
    return data.incident;
  },

  async triggerSOS(token: string, location?: { lat: number; lng: number }): Promise<Incident> {
    return this.createIncident(token, {
      type: "safety_concern",
      description: "Emergency SOS alert triggered by rider",
      location,
      priority: "urgent",
    });
  },
};

