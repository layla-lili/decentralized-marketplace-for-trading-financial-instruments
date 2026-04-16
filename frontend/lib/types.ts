// Platform Balance Type
export interface PlatformBalance {
  id: string;
  userId: string;
  assetId: string;
  balance: string;
  reserved: string;
  asset?: Asset;
}

// User Types
export interface User {
  id: string;
  walletAddress: string;
  legalName: string;
  email: string;
  passportPhoto?: string | null;
  createdAt: string;
  updatedAt: string;
  platformBalances?: PlatformBalance[];
}

export interface Balance {
  token: string;
  balance: string;
  decimals: number;
  formatted: string;
}

export interface UserBalance {
  walletAddress: string;
  balances: Balance[];
  platformBalances: PlatformBalance[];
}

// Asset Types
export interface Asset {
  id: string;
  name: string;
  symbol: string;
  type: "STABLECOIN" | "SHARE" | "BOND";
  contractAddress: string;
  decimals: number;
  priceHistory: Record<string, number>;
  createdAt: string;
}

// Order Types
export enum OrderType {
  BUY = "BUY",
  SELL = "SELL",
}

export enum OrderStatus {
  PENDING = "PENDING",
  PARTIALLY_FILLED = "PARTIALLY_FILLED",
  FILLED = "FILLED",
  CANCELLED = "CANCELLED",
}

export interface Order {
  id: string;
  userId: string;
  assetId: string;
  symbol: string;
  type: OrderType;
  quantity: string;
  price: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  symbol: string;
  type: OrderType;
  quantity: string;
  price: string;
}

export interface OrderBook {
  symbol: string;
  buys: Order[];
  sells: Order[];
}

// Trade Types
export interface Trade {
  id: string;
  symbol: string;
  quantity: string;
  price: string;
  timestamp: string;
  buyerAddress?: string;
  sellerAddress?: string;
  buyerUserId?: string;
  sellerUserId?: string;
}

export interface UserTradesResponse {
  walletAddress: string;
  trades: Trade[];
}

export interface HealthResponse {
  status: string;
  timestamp: string;
}

// Platform Balance
export interface PlatformBalance {
  id: string;
  userId: string;
  assetId: string;
  balance: string;
  reserved: string;
  updatedAt: string;
}
