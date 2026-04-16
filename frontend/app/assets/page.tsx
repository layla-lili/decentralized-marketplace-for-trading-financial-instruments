"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useWallet } from "@/app/providers";
import { api } from "@/lib/api";
import { OrderType, OrderBook, Trade, Order } from "@/lib/types";
import { PriceChart } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ASSETS = [
  {
    symbol: "TRG",
    name: "Stablecoin",
    price: 1,
    description: "TRG stablecoin",
  },
  {
    symbol: "CLV",
    name: "Clove Shares",
    price: 10,
    description: "Clove Company shares",
  },
  {
    symbol: "ROO",
    name: "Rooibos Shares",
    price: 10,
    description: "Rooibos Limited shares",
  },
  { symbol: "GOV", name: "Bonds", price: 200, description: "Government bonds" },
];

interface OrderForm {
  type: OrderType;
  quantity: string;
  price: string;
}

export default function AssetsPage() {
  const { user, userId } = useWallet();
  const [selectedAsset, setSelectedAsset] = useState("TRG");
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [userTrades, setUserTrades] = useState<Trade[]>([]);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [orderForm, setOrderForm] = useState<OrderForm>({
    type: OrderType.BUY,
    quantity: "",
    price: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cancelingOrderId, setCancelingOrderId] = useState<string | null>(null);

  const asset = ASSETS.find((a) => a.symbol === selectedAsset);

  useEffect(() => {
    if (!user) return;

    loadOrderBook();
    loadTrades();
    if (userId) {
      loadUserTrades();
      loadUserOrders();
    }

    // Refresh every 5 seconds
    const interval = setInterval(() => {
      loadOrderBook();
      loadTrades();
      if (userId) {
        loadUserTrades();
        loadUserOrders();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedAsset, user, userId]);

  const loadOrderBook = async () => {
    try {
      const data = await api.getOrderBook(selectedAsset);
      setOrderBook(data);
    } catch (err) {
      console.error("Failed to load order book:", err);
    }
  };

  const loadTrades = async () => {
    try {
      const data = await api.getAllTrades();
      // Filter trades for selected asset
      setTrades(data);
    } catch (err) {
      console.error("Failed to load trades:", err);
    }
  };

  const loadUserTrades = async () => {
    if (!userId) return;
    try {
      const response = await api.getUserTrades(userId);
      setUserTrades(response.trades || []);
    } catch (err) {
      console.error("Failed to load user trades:", err);
    }
  };

  const loadUserOrders = async () => {
    if (!userId) return;
    try {
      // Get all orders for this asset
      const orders = await api.listOrders(selectedAsset);
      // Filter for current user's pending orders
      const myOrders = Array.isArray(orders)
        ? orders.filter(
            (o: Order) => o.userId === userId && o.status === "PENDING",
          )
        : [];
      setUserOrders(myOrders);
    } catch (err) {
      console.error("Failed to load user orders:", err);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!userId) return;
    setCancelingOrderId(orderId);
    try {
      await api.cancelOrder(orderId, userId);
      setSuccess("Order cancelled successfully!");
      await loadUserOrders();
      await loadOrderBook();
      await loadTrades();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel order");
    } finally {
      setCancelingOrderId(null);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user || !userId) {
      setError("Please connect your wallet first");
      return;
    }

    if (!orderForm.quantity || !orderForm.price) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      await api.createOrder(userId, {
        symbol: selectedAsset,
        type: orderForm.type,
        quantity: orderForm.quantity,
        price: orderForm.price,
      });

      setSuccess(`${orderForm.type} order created successfully!`);
      setOrderForm({ type: OrderType.BUY, quantity: "", price: "" });

      // Reload order book
      await loadOrderBook();
      await loadTrades();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">
            Connect Wallet First
          </h1>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link
            href="/"
            className="text-2xl font-bold text-white hover:text-slate-300"
          >
            💰 FinEx
          </Link>
          <div className="flex gap-4">
            <Link href="/portfolio">
              <Button variant="outline" size="sm">
                Portfolio
              </Button>
            </Link>
            <Link href="/transactions">
              <Button variant="outline" size="sm">
                History
              </Button>
            </Link>
            <Link href="/faq">
              <Button variant="outline" size="sm">
                FAQ
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Asset Selector */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Trade Assets</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {ASSETS.map((a) => (
              <Button
                key={a.symbol}
                variant={selectedAsset === a.symbol ? "default" : "outline"}
                onClick={() => setSelectedAsset(a.symbol)}
                className="h-auto py-3"
              >
                <div className="text-center">
                  <div className="font-bold">{a.symbol}</div>
                  <div className="text-xs text-slate-500">${a.price}</div>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {asset && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Creation Form */}
            <Card className="bg-slate-800 border-slate-700 lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-white">Create Order</CardTitle>
                <CardDescription>{asset.name}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateOrder} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Order Type
                    </label>
                    <div className="flex gap-2">
                      {[OrderType.BUY, OrderType.SELL].map((type) => (
                        <Button
                          key={type}
                          type="button"
                          variant={
                            orderForm.type === type ? "default" : "outline"
                          }
                          onClick={() => setOrderForm({ ...orderForm, type })}
                          className="flex-1"
                        >
                          {type}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Quantity
                    </label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      value={orderForm.quantity}
                      onChange={(e) =>
                        setOrderForm({ ...orderForm, quantity: e.target.value })
                      }
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Price (in TRG)
                    </label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      value={orderForm.price}
                      onChange={(e) =>
                        setOrderForm({ ...orderForm, price: e.target.value })
                      }
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  {error && (
                    <div className="text-sm text-red-500 bg-red-900/20 p-2 rounded">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="text-sm text-green-500 bg-green-900/20 p-2 rounded">
                      {success}
                    </div>
                  )}

                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? "Creating..." : "Create Order"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Order Book & Trades */}
            <div className="lg:col-span-2 space-y-6">
              {/* Price Chart */}
              {trades && trades.length > 0 && (
                <PriceChart
                  data={trades
                    .filter((t) => t.symbol === selectedAsset)
                    .map((t) => ({
                      timestamp: new Date(t.timestamp),
                      price: parseFloat(t.price),
                    }))
                    .slice(-20)} // Show last 20 trades
                  title={`${selectedAsset} Price History`}
                  assetSymbol={selectedAsset}
                />
              )}

              {/* Order Book */}
              {orderBook && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      Order Book - {selectedAsset}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-6">
                      {/* Buy Orders */}
                      <div>
                        <h3 className="font-semibold text-green-400 mb-2">
                          Buy Orders
                        </h3>
                        {orderBook?.buys && orderBook.buys.length > 0 ? (
                          <div className="space-y-1 text-sm">
                            {orderBook.buys.slice(0, 5).map((order) => (
                              <div
                                key={order.id}
                                className="flex justify-between text-slate-300"
                              >
                                <span>{order.quantity}x</span>
                                <span className="text-green-400">
                                  {order.price}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400 text-sm">
                            No buy orders
                          </p>
                        )}
                      </div>

                      {/* Sell Orders */}
                      <div>
                        <h3 className="font-semibold text-red-400 mb-2">
                          Sell Orders
                        </h3>
                        {orderBook?.sells && orderBook.sells.length > 0 ? (
                          <div className="space-y-1 text-sm">
                            {orderBook.sells.slice(0, 5).map((order) => (
                              <div
                                key={order.id}
                                className="flex justify-between text-slate-300"
                              >
                                <span>{order.quantity}x</span>
                                <span className="text-red-400">
                                  {order.price}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400 text-sm">
                            No sell orders
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* My Open Orders */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">My Open Orders</CardTitle>
                  <CardDescription>
                    Your pending {selectedAsset} orders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {userOrders.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700">
                          <TableHead className="text-slate-300">Type</TableHead>
                          <TableHead className="text-slate-300 text-right">
                            Quantity
                          </TableHead>
                          <TableHead className="text-slate-300 text-right">
                            Price
                          </TableHead>
                          <TableHead className="text-slate-300 text-right">
                            Action
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userOrders.map((order) => (
                          <TableRow key={order.id} className="border-slate-700">
                            <TableCell>
                              <span
                                className={
                                  order.type === "BUY"
                                    ? "text-green-400 font-semibold"
                                    : "text-red-400 font-semibold"
                                }
                              >
                                {order.type}
                              </span>
                            </TableCell>
                            <TableCell className="text-slate-300 text-right">
                              {order.quantity}
                            </TableCell>
                            <TableCell className="text-slate-300 text-right">
                              {order.price}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCancelOrder(order.id)}
                                disabled={cancelingOrderId === order.id}
                                className="text-red-400 hover:text-red-300"
                              >
                                {cancelingOrderId === order.id
                                  ? "Canceling..."
                                  : "Cancel"}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-slate-400">
                      No open orders for {selectedAsset}. Create one above!
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Recent Trades */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Recent Trades</CardTitle>
                </CardHeader>
                <CardContent>
                  {trades.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700">
                          <TableHead className="text-slate-300">
                            Asset
                          </TableHead>
                          <TableHead className="text-slate-300">
                            Quantity
                          </TableHead>
                          <TableHead className="text-slate-300">
                            Price
                          </TableHead>
                          <TableHead className="text-slate-300">Time</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {trades.slice(0, 5).map((trade) => (
                          <TableRow key={trade.id} className="border-slate-700">
                            <TableCell className="text-slate-300">
                              {trade.symbol}
                            </TableCell>
                            <TableCell className="text-slate-300">
                              {trade.quantity}
                            </TableCell>
                            <TableCell className="text-slate-300">
                              {trade.price}
                            </TableCell>
                            <TableCell className="text-slate-400 text-sm">
                              {new Date(trade.timestamp).toLocaleTimeString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-slate-400">No trades yet</p>
                  )}
                </CardContent>
              </Card>

              {/* My Trades */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">My Trades</CardTitle>
                </CardHeader>
                <CardContent>
                  {userTrades.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700">
                          <TableHead className="text-slate-300">
                            Asset
                          </TableHead>
                          <TableHead className="text-slate-300">
                            Quantity
                          </TableHead>
                          <TableHead className="text-slate-300">
                            Price
                          </TableHead>
                          <TableHead className="text-slate-300">Side</TableHead>
                          <TableHead className="text-slate-300">Time</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userTrades.slice(0, 5).map((trade) => {
                          const isBuyer = trade.buyerUserId === userId;
                          return (
                            <TableRow
                              key={trade.id}
                              className="border-slate-700"
                            >
                              <TableCell className="text-slate-300">
                                {trade.symbol}
                              </TableCell>
                              <TableCell className="text-slate-300">
                                {trade.quantity}
                              </TableCell>
                              <TableCell className="text-slate-300">
                                {trade.price}
                              </TableCell>
                              <TableCell>
                                <span
                                  className={
                                    isBuyer
                                      ? "text-green-400 font-semibold"
                                      : "text-red-400 font-semibold"
                                  }
                                >
                                  {isBuyer ? "BUY" : "SELL"}
                                </span>
                              </TableCell>
                              <TableCell className="text-slate-400 text-sm">
                                {new Date(trade.timestamp).toLocaleTimeString()}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-slate-400">No trades yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
