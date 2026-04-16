import {
  User,
  CreateOrderRequest,
  Order,
  OrderBook,
  Trade,
  HealthResponse,
  UserBalance,
  UserTradesResponse,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

// Generic fetch wrapper
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error ||
          `API error: ${response.status} ${response.statusText}`,
      );
    }

    return response.json();
  } catch (error) {
    console.error(`[API Error] ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  // Health Check
  health: () => fetchAPI<HealthResponse>("/health"),

  // Users
  registerUser: (
    walletAddress: string,
    legalName: string,
    email: string,
    passportPhoto?: string | null,
  ) =>
    fetchAPI<User>("/users/register", {
      method: "POST",
      body: JSON.stringify({
        walletAddress,
        legalName,
        email,
        passportPhoto: passportPhoto || null,
      }),
    }),

  getUserProfile: (userId: string) => fetchAPI<User>(`/users/${userId}`),

  getUserBalances: (userId: string) =>
    fetchAPI<UserBalance>(`/users/${userId}/balances`),

  // Orders
  createOrder: (userId: string, order: CreateOrderRequest) =>
    fetchAPI<Order>("/orders", {
      method: "POST",
      body: JSON.stringify({
        userId,
        assetSymbol: order.symbol,
        type: order.type,
        quantity: order.quantity,
        price: order.price,
      }),
    }),

  listOrders: (symbol: string) => fetchAPI<Order[]>(`/orders/${symbol}`),

  getOrderBook: (symbol: string) =>
    fetchAPI<OrderBook>(`/orders/${symbol}/book`),

  cancelOrder: (orderId: string, userId: string) =>
    fetchAPI<{ success: boolean }>(`/orders/${orderId}/cancel`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    }),

  // Trades
  getAllTrades: () => fetchAPI<Trade[]>("/trades"),

  getUserTrades: (userId: string) =>
    fetchAPI<UserTradesResponse>(`/trades/user/${userId}`),

  // Transfers (Deposits/Withdrawals)
  withdraw: (userId: string, assetSymbol: string, amount: string) =>
    fetchAPI<{
      transactionId: string;
      transactionHash: string;
      status: string;
      amount: string;
      asset: string;
      recipientAddress: string;
    }>("/transfers/withdrawals", {
      method: "POST",
      body: JSON.stringify({
        userId,
        assetSymbol,
        amount,
      }),
    }),

  deposit: (
    userId: string,
    assetSymbol: string,
    amount: string,
    txHash?: string,
  ) =>
    fetchAPI<{
      transactionId: string;
      status: string;
      amount: string;
      asset: string;
      newBalance: string;
    }>("/transfers/deposits", {
      method: "POST",
      body: JSON.stringify({
        userId,
        assetSymbol,
        amount,
        txHash,
      }),
    }),
};
