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

export interface RiderProfile {
  riderId: string;
  name: string;
  phoneNumber: string;
  email?: string;
  vehicle: {
    type: "bike" | "scooter" | "bicycle";
    registrationNumber?: string;
    model?: string;
  };
  documents?: {
    drivingLicense?: {
      number?: string;
      verified?: boolean;
      documentUrl?: string;
      expiryDate?: Date;
    };
    vehicleRC?: {
      number?: string;
      verified?: boolean;
      documentUrl?: string;
    };
    aadhar?: {
      number?: string;
      verified?: boolean;
      documentUrl?: string;
    };
  };
  bankDetails?: {
    accountNumber?: string;
    ifscCode?: string;
    accountHolderName?: string;
  };
  status: "pending" | "approved" | "rejected" | "suspended";
  availability: "online" | "offline" | "available" | "busy";
  stats: {
    totalDeliveries: number;
    completedDeliveries: number;
    cancelledDeliveries: number;
    averageDeliveryTime?: number;
    averageRating: number;
    totalRatings: number;
  };
  earnings: {
    totalEarned: number;
    pendingAmount: number;
  };
  currentShift?: {
    shiftId: string;
    warehouseCode: string;
    startedAt: string;
  };
}

export interface RiderStats {
  riderId: string;
  name: string;
  stats: {
    totalDeliveries: number;
    completedDeliveries: number;
    cancelledDeliveries: number;
    averageDeliveryTime?: number;
    averageRating: number;
    totalRatings: number;
  };
  earnings: {
    totalEarned: number;
    pendingAmount: number;
  };
  status: string;
  availability: string;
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

export const riderService = {
  async getProfile(token: string, riderId: string): Promise<RiderProfile> {
    try {
      const response = await apiCall(`/api/delivery/riders/${riderId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }, token);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const status = response.status;
        
        if (status === 401) {
          throw new Error("Authentication failed. Please login again.");
        } else if (status === 403) {
          throw new Error("Access denied. You don't have permission to view this profile.");
        } else if (status === 404) {
          throw new Error("Rider profile not found.");
        } else if (status >= 500) {
          throw new Error("Server error. Please try again later.");
        } else {
          throw new Error(errorData.error || `Failed to fetch rider profile (${status})`);
        }
      }

      const data = await response.json();
      if (!data.rider) {
        throw new Error("Invalid response format from server");
      }
      return data.rider;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      // Handle network errors
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Network error. Please check your connection and try again.");
      }
      throw new Error("Failed to fetch rider profile. Please try again.");
    }
  },

  async updateProfile(
    token: string,
    riderId: string,
    updates: {
      name?: string;
      email?: string;
      vehicle?: {
        registrationNumber?: string;
        model?: string;
      };
      bankDetails?: {
        accountNumber?: string;
        ifscCode?: string;
        accountHolderName?: string;
      };
    }
  ): Promise<RiderProfile> {
    const response = await apiCall(`/api/delivery/riders/${riderId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    }, token);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update profile");
    }

    const data = await response.json();
    return data.rider;
  },

  async getStats(token: string, riderId: string): Promise<RiderStats> {
    const response = await apiCall(`/api/delivery/riders/${riderId}/stats`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }, token);

    if (!response.ok) {
      throw new Error("Failed to fetch rider stats");
    }

    const data = await response.json();
    return data.stats;
  },

  async uploadDocument(
    token: string,
    riderId: string,
    documentType: "drivingLicense" | "vehicleRC" | "aadhar",
    documentUrl: string
  ): Promise<RiderProfile> {
    const response = await apiCall(`/api/delivery/riders/${riderId}/documents`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type: documentType,
        url: documentUrl,
      }),
    }, token);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to upload document");
    }

    const data = await response.json();
    return data.rider;
  },
};

