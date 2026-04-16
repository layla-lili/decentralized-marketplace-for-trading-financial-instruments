"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "@/app/providers";
import { api } from "@/lib/api";
import { PlatformBalance } from "@/lib/types";
import { AllocationChart } from "@/components/charts";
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

export default function PortfolioPage() {
  const { user, userId, balances, refreshBalances } = useWallet();
  const [withdrawingAsset, setWithdrawingAsset] = useState<string | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawError, setWithdrawError] = useState("");
  const [withdrawSuccess, setWithdrawSuccess] = useState("");
  const [depositingAsset, setDepositingAsset] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);
  const [depositError, setDepositError] = useState("");
  const [depositSuccess, setDepositSuccess] = useState("");
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);

  const loadPendingOrders = async () => {
    if (!userId) return;
    try {
      // Load all orders from all assets to check for pending
      const assets = ["TRG", "CLV", "ROO", "GOV"];
      const allOrders: any[] = [];

      for (const asset of assets) {
        try {
          const orders = await api.listOrders(asset);
          if (Array.isArray(orders)) {
            const userOrders = orders.filter(
              (o) => o.userId === userId && o.status === "PENDING",
            );
            allOrders.push(...userOrders);
          }
        } catch (err) {
          // Continue if one asset fails
        }
      }

      setPendingOrders(allOrders);
    } catch (err) {
      console.error("Failed to load pending orders:", err);
    }
  };

  useEffect(() => {
    if (!userId) return;

    // Load balances immediately
    refreshBalances(userId);
    loadPendingOrders();

    // Refresh every 10 seconds
    const interval = setInterval(() => {
      refreshBalances(userId);
      loadPendingOrders();
    }, 10000);

    return () => clearInterval(interval);
  }, [userId, refreshBalances]);

  const handleWithdraw = async (assetSymbol: string) => {
    if (!userId || !withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      setWithdrawError("Please enter a valid amount");
      return;
    }

    // Check available balance for this asset
    const assetBalance = balances?.platformBalances?.find(
      (b) => b.asset?.symbol === assetSymbol,
    );

    if (!assetBalance) {
      setWithdrawError("Asset not found");
      return;
    }

    const balance = parseFloat(assetBalance.balance || "0");
    const reserved = parseFloat(assetBalance.reserved || "0");
    const available = balance - reserved;
    const withdrawAmount_num = parseFloat(withdrawAmount);

    if (withdrawAmount_num > available) {
      setWithdrawError(
        `Insufficient balance. You have ${available.toFixed(2)} ${assetSymbol} available.`,
      );
      return;
    }

    setIsWithdrawing(true);
    setWithdrawError("");
    setWithdrawSuccess("");

    try {
      // Refresh balances first to ensure we have latest order status
      await refreshBalances(userId);

      const result = await api.withdraw(userId, assetSymbol, withdrawAmount);
      setWithdrawSuccess(
        `✓ Withdrawal successful! TX: ${result.transactionHash?.slice(0, 10)}...`,
      );
      setWithdrawAmount("");
      setWithdrawingAsset(null);

      // Refresh balances after 2 seconds
      setTimeout(() => {
        refreshBalances(userId);
      }, 2000);
    } catch (error) {
      setWithdrawError(
        error instanceof Error ? error.message : "Withdrawal failed",
      );
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleDeposit = async (assetSymbol: string) => {
    if (!userId || !depositAmount || parseFloat(depositAmount) <= 0) {
      setDepositError("Please enter a valid amount");
      return;
    }

    setIsDepositing(true);
    setDepositError("");
    setDepositSuccess("");

    try {
      // In production, this would send funds to the vault first
      // For audit purposes, we'll call the deposit endpoint directly
      // This simulates the user having already sent funds to the vault contract

      const result = await api.deposit(userId, assetSymbol, depositAmount);
      setDepositSuccess(`✓ Deposit confirmed! Your balance has been updated.`);
      setDepositAmount("");
      setDepositingAsset(null);

      // Refresh balances after 2 seconds
      setTimeout(() => {
        refreshBalances(userId);
      }, 2000);
    } catch (error) {
      setDepositError(
        error instanceof Error ? error.message : "Deposit failed",
      );
    } finally {
      setIsDepositing(false);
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

  // Calculate total value in TRG from platformBalances
  const totalValue =
    balances?.platformBalances?.reduce(
      (sum: number, balance: PlatformBalance) => {
        const value = parseFloat(balance.balance || "0");
        // TODO: Multiply by token price when available
        // For now: TRG=1, CLV=10, ROO=10, GOV=200
        return sum + value;
      },
      0,
    ) || 0;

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
            <Link href="/assets">
              <Button variant="outline" size="sm">
                Assets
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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Your Portfolio</h1>
          <p className="text-slate-400">Manage your assets and positions</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm font-medium">
                Total Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                ₮ {totalValue.toFixed(2)}
              </div>
              <p className="text-xs text-slate-400 mt-1">TRG equivalent</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm font-medium">
                Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-white font-mono">
                {user.walletAddress.slice(0, 10)}...
              </div>
              <p className="text-xs text-slate-400 mt-1">{user.legalName}</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm font-medium">
                Assets Held
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {balances?.platformBalances?.length || 0}
              </div>
              <p className="text-xs text-slate-400 mt-1">different types</p>
            </CardContent>
          </Card>
        </div>

        {/* Allocation Chart */}
        {balances?.platformBalances && balances.platformBalances.length > 0 && (
          <div className="mb-8">
            <AllocationChart
              data={balances.platformBalances.map(
                (balance: PlatformBalance) => ({
                  label: balance.asset?.symbol || "Unknown",
                  value: parseFloat(balance.balance || "0"),
                  color: [
                    "#3b82f6", // Blue
                    "#10b981", // Green
                    "#f59e0b", // Amber
                    "#ef4444", // Red
                  ][balances.platformBalances.indexOf(balance) % 4],
                }),
              )}
            />
          </div>
        )}

        {/* Holdings Table */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Your Holdings</CardTitle>
            <CardDescription>
              Current balances across all assets
            </CardDescription>
          </CardHeader>
          <CardContent>
            {balances?.platformBalances &&
            balances.platformBalances.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700">
                    <TableHead className="text-slate-300">Asset</TableHead>
                    <TableHead className="text-slate-300 text-right">
                      Balance
                    </TableHead>
                    <TableHead className="text-slate-300 text-right">
                      Reserved
                    </TableHead>
                    <TableHead className="text-slate-300 text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {balances.platformBalances.map((balance: PlatformBalance) => {
                    // Get symbol from the asset object returned by backend
                    const symbol = balance.asset?.symbol || "Unknown";

                    return (
                      <TableRow key={balance.id} className="border-slate-700">
                        <TableCell className="text-white font-semibold">
                          {symbol}
                        </TableCell>
                        <TableCell className="text-slate-300 text-right font-mono text-sm">
                          {parseFloat(balance.balance || "0").toFixed(2)}
                        </TableCell>
                        <TableCell className="text-slate-300 text-right font-mono text-sm">
                          {parseFloat(
                            (balance as PlatformBalance).reserved || "0",
                          ).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setDepositingAsset(symbol);
                                setDepositAmount("");
                                setDepositError("");
                                setDepositSuccess("");
                              }}
                            >
                              Deposit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setWithdrawingAsset(symbol);
                                setWithdrawAmount("");
                                setWithdrawError("");
                                setWithdrawSuccess("");
                              }}
                            >
                              Withdraw
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-400 mb-4">No balances yet</p>
                <Link href="/assets">
                  <Button>Start Trading</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Withdrawal Dialog */}
      {withdrawingAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-white mb-4">
              Withdraw {withdrawingAsset}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Amount
                </label>
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
                {withdrawingAsset && balances?.platformBalances && (
                  <div className="text-xs text-slate-400 mt-2">
                    {(() => {
                      const assetBalance = balances.platformBalances.find(
                        (b) => b.asset?.symbol === withdrawingAsset,
                      );
                      const balance = parseFloat(assetBalance?.balance || "0");
                      const reserved = parseFloat(
                        assetBalance?.reserved || "0",
                      );
                      const available = balance - reserved;
                      return `Available: ${available.toFixed(2)} ${withdrawingAsset}`;
                    })()}
                  </div>
                )}
              </div>

              {pendingOrders.length > 0 && (
                <div className="text-sm bg-amber-900/30 border border-amber-700 p-3 rounded">
                  <div className="text-amber-400 font-semibold mb-2">
                    ⚠️ Pending Orders Found ({pendingOrders.length})
                  </div>
                  <div className="text-amber-200 text-xs space-y-1 max-h-32 overflow-y-auto">
                    {pendingOrders.map((order) => (
                      <div key={order.id}>
                        • {order.symbol}: {order.type} {order.quantity} @{" "}
                        {order.price}
                      </div>
                    ))}
                  </div>
                  <div className="text-amber-300 text-xs mt-2">
                    Cancel all pending orders on the Assets page before
                    withdrawing
                  </div>
                </div>
              )}

              {withdrawError && (
                <div className="text-sm text-red-500 bg-red-900/20 p-2 rounded">
                  {withdrawError}
                </div>
              )}

              {withdrawSuccess && (
                <div className="text-sm text-green-500 bg-green-900/20 p-2 rounded">
                  {withdrawSuccess}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setWithdrawingAsset(null);
                    setWithdrawAmount("");
                    setWithdrawError("");
                  }}
                  disabled={isWithdrawing}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleWithdraw(withdrawingAsset)}
                  disabled={isWithdrawing || !withdrawAmount}
                  className="flex-1"
                >
                  {isWithdrawing ? "Processing..." : "Confirm Withdrawal"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deposit Dialog */}
      {depositingAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-white mb-4">
              Deposit {depositingAsset}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Amount
                </label>
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
                <div className="text-xs text-slate-400 mt-2">
                  Enter amount to deposit into your account
                </div>
              </div>

              <div className="text-sm bg-blue-900/30 border border-blue-700 p-3 rounded">
                <div className="text-blue-400 font-semibold mb-2">
                  ℹ️ Deposit Process
                </div>
                <div className="text-blue-200 text-xs space-y-1">
                  <div>
                    • This deposits {depositingAsset} into your trading account
                  </div>
                  <div>• Your balance will increase after confirmation</div>
                  <div>
                    • In production, you would first send funds to the vault
                    contract
                  </div>
                </div>
              </div>

              {depositError && (
                <div className="text-sm text-red-500 bg-red-900/20 p-2 rounded">
                  {depositError}
                </div>
              )}

              {depositSuccess && (
                <div className="text-sm text-green-500 bg-green-900/20 p-2 rounded">
                  {depositSuccess}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDepositingAsset(null);
                    setDepositAmount("");
                    setDepositError("");
                  }}
                  disabled={isDepositing}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDeposit(depositingAsset)}
                  disabled={isDepositing || !depositAmount}
                  className="flex-1"
                >
                  {isDepositing ? "Processing..." : "Confirm Deposit"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
