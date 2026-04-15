"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useWallet } from "@/app/providers";
import { Button } from "@/components/ui/button";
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

  useEffect(() => {
    if (!userId) return;

    // Load balances immediately
    refreshBalances(userId);

    // Refresh every 10 seconds
    const interval = setInterval(() => {
      refreshBalances(userId);
    }, 10000);

    return () => clearInterval(interval);
  }, [userId, refreshBalances]);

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
    user?.platformBalances?.reduce((sum, balance) => {
      const value = parseFloat(balance.balance || "0");
      // TODO: Multiply by token price when available
      // For now: TRG=1, CLV=10, ROO=10, GOV=200
      return sum + value;
    }, 0) || 0;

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
                {user?.platformBalances?.length || 0}
              </div>
              <p className="text-xs text-slate-400 mt-1">different types</p>
            </CardContent>
          </Card>
        </div>

        {/* Holdings Table */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Your Holdings</CardTitle>
            <CardDescription>
              Current balances across all assets
            </CardDescription>
          </CardHeader>
          <CardContent>
            {user?.platformBalances && user.platformBalances.length > 0 ? (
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
                  {user.platformBalances.map((balance) => {
                    // Map asset IDs to symbols (hardcoded for MVP)
                    const assetSymbols: Record<string, string> = {
                      cmnzgu4110000d9vd997500u3: "TRG",
                      cmnzgu41f0003d9vdyaa188om: "CLV",
                      cmnzgu41f0002d9vdv4s2mri0: "ROO",
                      cmnzgu41c0001d9vd38d8adbq: "GOV",
                    };
                    const symbol = assetSymbols[balance.assetId] || "Unknown";

                    return (
                      <TableRow key={balance.id} className="border-slate-700">
                        <TableCell className="text-white font-semibold">
                          {symbol}
                        </TableCell>
                        <TableCell className="text-slate-300 text-right font-mono text-sm">
                          {balance.balance}
                        </TableCell>
                        <TableCell className="text-slate-300 text-right font-mono text-sm">
                          {balance.reserved}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled
                            title="Coming in Phase 7"
                          >
                            Withdraw
                          </Button>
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

        {/* Coming Soon */}
        <div className="mt-8 bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Coming Soon</h2>
          <ul className="space-y-2 text-slate-300 text-sm">
            <li>✓ Withdraw funds to blockchain</li>
            <li>✓ View pending orders</li>
            <li>✓ Trade history</li>
            <li>✓ Portfolio allocation chart</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
