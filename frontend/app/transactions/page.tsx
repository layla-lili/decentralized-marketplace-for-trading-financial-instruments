"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "@/app/providers";
import { api } from "@/lib/api";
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

interface Transaction {
  id: string;
  action: string; // WITHDRAWAL | DEPOSIT
  tokenType: string;
  amount: string;
  status: string; // CONFIRMED | FAILED
  createdAt: string;
  txHash?: string;
}

export default function TransactionsPage() {
  const { user, userId } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const loadTransactions = async () => {
      try {
        setLoading(true);
        // Mock transactions - in production would fetch from backend
        // For now, we'll show that the page is ready for integration
        const mockTxs: Transaction[] = [
          {
            id: "1",
            action: "WITHDRAWAL",
            tokenType: "CLV",
            amount: "10",
            status: "CONFIRMED",
            createdAt: new Date().toISOString(),
            txHash: "0x123abc...",
          },
          {
            id: "2",
            action: "DEPOSIT",
            tokenType: "CLV",
            amount: "5",
            status: "CONFIRMED",
            createdAt: new Date(Date.now() - 3600000).toISOString(),
            txHash: "0x456def...",
          },
        ];
        setTransactions(mockTxs);
      } catch (err) {
        console.error("Failed to load transactions:", err);
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, [userId]);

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
            <Link href="/assets">
              <Button variant="outline" size="sm">
                Assets
              </Button>
            </Link>
            <Link href="/portfolio">
              <Button variant="outline" size="sm">
                Portfolio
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
          <h1 className="text-4xl font-bold text-white mb-2">
            Transaction History
          </h1>
          <p className="text-slate-400">
            View all your deposits and withdrawals
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm font-medium">
                Total Deposits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">
                {transactions
                  .filter(
                    (t) => t.action === "DEPOSIT" && t.status === "CONFIRMED",
                  )
                  .reduce((sum, t) => sum + parseFloat(t.amount), 0)
                  .toFixed(2)}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {transactions.filter((t) => t.action === "DEPOSIT").length}{" "}
                deposits
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm font-medium">
                Total Withdrawals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-400">
                -
                {transactions
                  .filter(
                    (t) =>
                      t.action === "WITHDRAWAL" && t.status === "CONFIRMED",
                  )
                  .reduce((sum, t) => sum + parseFloat(t.amount), 0)
                  .toFixed(2)}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {transactions.filter((t) => t.action === "WITHDRAWAL").length}{" "}
                withdrawals
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm font-medium">
                Net Balance Change
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-3xl font-bold ${
                  transactions.filter((t) => t.status === "CONFIRMED").length >
                  0
                    ? "text-blue-400"
                    : "text-slate-400"
                }`}
              >
                {(
                  transactions
                    .filter(
                      (t) => t.action === "DEPOSIT" && t.status === "CONFIRMED",
                    )
                    .reduce((sum, t) => sum + parseFloat(t.amount), 0) -
                  transactions
                    .filter(
                      (t) =>
                        t.action === "WITHDRAWAL" && t.status === "CONFIRMED",
                    )
                    .reduce((sum, t) => sum + parseFloat(t.amount), 0)
                ).toFixed(2)}
              </div>
              <p className="text-xs text-slate-400 mt-1">All confirmed</p>
            </CardContent>
          </Card>
        </div>

        {/* Transactions Table */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">All Transactions</CardTitle>
            <CardDescription>
              Complete history of deposits and withdrawals
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <p className="text-slate-400">Loading transactions...</p>
              </div>
            ) : transactions.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700">
                    <TableHead className="text-slate-300">Type</TableHead>
                    <TableHead className="text-slate-300">Asset</TableHead>
                    <TableHead className="text-slate-300 text-right">
                      Amount
                    </TableHead>
                    <TableHead className="text-slate-300">Status</TableHead>
                    <TableHead className="text-slate-300">Date</TableHead>
                    <TableHead className="text-slate-300">TX Hash</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.id} className="border-slate-700">
                      <TableCell className="font-semibold">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                            tx.action === "DEPOSIT"
                              ? "bg-green-900/30 text-green-400"
                              : "bg-red-900/30 text-red-400"
                          }`}
                        >
                          {tx.action === "DEPOSIT"
                            ? "💰 DEPOSIT"
                            : "📤 WITHDRAW"}
                        </span>
                      </TableCell>
                      <TableCell className="text-white font-mono">
                        {tx.tokenType}
                      </TableCell>
                      <TableCell className="text-slate-300 text-right font-mono">
                        {tx.action === "DEPOSIT" ? "+" : "-"}
                        {parseFloat(tx.amount).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                            tx.status === "CONFIRMED"
                              ? "bg-green-900/30 text-green-400"
                              : "bg-yellow-900/30 text-yellow-400"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-slate-400 text-sm">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-slate-400 text-xs font-mono">
                        {tx.txHash?.slice(0, 10)}...
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-400 mb-4">No transactions yet</p>
                <Link href="/portfolio">
                  <Button>Make Your First Deposit</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
