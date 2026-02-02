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

export interface Payout {
  _id: string;
  payoutNumber: string;
  riderId: string;
  riderPhoneNumber: string;
  amount: number;
  periodStart: Date;
  periodEnd: Date;
  method: "bank_transfer" | "upi" | "wallet";
  accountDetails: {
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
    walletId?: string;
    bankName?: string;
    accountHolderName?: string;
  };
  status: "pending" | "approved" | "processing" | "completed" | "rejected";
  breakdown: {
    baseEarnings: number;
    incentives: number;
    penalties: number;
    tax: number;
    total: number;
  };
  requestedAt: Date;
  approvedAt?: Date;
  completedAt?: Date;
  rejectedAt?: Date;
  rejectionReason?: string;
  transactionId?: string;
  transactionReference?: string;
}

export interface PayoutStatement {
  periodStart: Date;
  periodEnd: Date;
  totalEarnings: number;
  breakdown: {
    baseEarnings: number;
    incentives: number;
    penalties: number;
    tax: number;
  };
  orders: Array<{
    orderId: string;
    orderNumber: string;
    amount: number;
    completedAt: Date;
  }>;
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

export const payoutService = {
  async getPayouts(token: string, limit: number = 20): Promise<Payout[]> {
    const response = await apiCall(`/api/payouts?limit=${limit}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }, token);

    if (!response.ok) {
      throw new Error("Failed to fetch payouts");
    }

    const data = await response.json();
    return data.payouts || [];
  },

  async getPayoutById(token: string, payoutId: string): Promise<Payout> {
    const response = await apiCall(`/api/payouts/${payoutId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }, token);

    if (!response.ok) {
      throw new Error("Failed to fetch payout");
    }

    const data = await response.json();
    return data.payout;
  },

  async createPayoutRequest(
    token: string,
    data: {
      periodStart: Date;
      periodEnd: Date;
      method: "bank_transfer" | "upi" | "wallet";
      accountDetails: {
        accountNumber?: string;
        ifscCode?: string;
        upiId?: string;
        walletId?: string;
        bankName?: string;
        accountHolderName?: string;
      };
    }
  ): Promise<Payout> {
    const response = await apiCall("/api/payouts/request", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...data,
        periodStart: data.periodStart.toISOString(),
        periodEnd: data.periodEnd.toISOString(),
      }),
    }, token);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create payout request");
    }

    const result = await response.json();
    return result.payout;
  },

  async getPayoutStatement(
    token: string,
    startDate: Date,
    endDate: Date
  ): Promise<PayoutStatement> {
    const response = await apiCall(
      `/api/payouts/statement?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      token
    );

    if (!response.ok) {
      throw new Error("Failed to fetch payout statement");
    }

    const data = await response.json();
    return data.statement;
  },
};

