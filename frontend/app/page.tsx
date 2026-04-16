"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWallet } from "./providers";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function HomePage() {
  const { user, walletAddress, connectWallet, disconnectWallet, isConnecting } =
    useWallet();
  const [showConnectDialog, setShowConnectDialog] = useState(false);
  const [formData, setFormData] = useState({
    walletAddress: "",
    legalName: "",
    email: "",
    passportPhoto: null as File | null,
  });
  const [passportPreview, setPassportPreview] = useState<string>("");
  const [error, setError] = useState("");

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate wallet address format
    if (!formData.walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      setError(
        "Invalid wallet address. Must be a valid Ethereum address (0x...)",
      );
      return;
    }

    try {
      // Convert passport photo to base64 if provided
      let passportPhotoData: string | null = null;
      if (formData.passportPhoto) {
        passportPhotoData = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.readAsDataURL(formData.passportPhoto!);
        });
      }

      await connectWallet(
        formData.walletAddress,
        formData.legalName,
        formData.email,
        passportPhotoData,
      );
      setShowConnectDialog(false);
      setFormData({
        walletAddress: "",
        legalName: "",
        email: "",
        passportPhoto: null,
      });
      setPassportPreview("");
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to connect wallet";

      // Provide helpful error messages
      if (errorMsg.includes("Failed to fetch") || errorMsg.includes("CORS")) {
        setError(
          "Backend server not responding. Make sure backend is running on http://localhost:3001",
        );
      } else if (errorMsg.includes("API error")) {
        setError(`API Error: ${errorMsg}. Check backend logs for details.`);
      } else {
        setError(errorMsg);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-white">💰 FinEx</div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <div className="text-sm text-slate-300">
                  <div className="font-semibold">{user.legalName}</div>
                  <div className="text-xs text-slate-400">
                    {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={disconnectWallet}>
                  Disconnect
                </Button>
              </>
            ) : (
              <Dialog
                open={showConnectDialog}
                onOpenChange={setShowConnectDialog}
              >
                <DialogTrigger asChild>
                  <Button size="sm">Connect Wallet</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Connect Your Wallet</DialogTitle>
                    <DialogDescription>
                      Enter your Ethereum address and details to connect to the
                      platform
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleConnect} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Wallet Address
                      </label>
                      <Input
                        type="text"
                        placeholder="0x..."
                        value={formData.walletAddress}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            walletAddress: e.target.value,
                          })
                        }
                        className="font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Legal Name
                      </label>
                      <Input
                        type="text"
                        placeholder="Your name"
                        value={formData.legalName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            legalName: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Email
                      </label>
                      <Input
                        type="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Passport Photo (Optional)
                      </label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setFormData({ ...formData, passportPhoto: file });
                            // Show preview
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setPassportPreview(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                      {passportPreview && (
                        <div className="mt-2">
                          <img
                            src={passportPreview}
                            alt="Passport preview"
                            className="h-20 w-20 object-cover rounded border border-slate-600"
                          />
                        </div>
                      )}
                    </div>
                    {error && (
                      <div className="text-sm text-red-500 bg-red-50 p-2 rounded">
                        {error}
                      </div>
                    )}
                    <Button
                      type="submit"
                      disabled={isConnecting}
                      className="w-full"
                    >
                      {isConnecting ? "Connecting..." : "Connect Wallet"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">
            Welcome to FinEx
          </h1>
          <p className="text-xl text-slate-300 mb-8">
            A decentralized marketplace for financial instruments—trading
            shares, bonds, and stablecoins on a private blockchain.
          </p>

          {user ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Link href="/assets">
                <Button className="w-full h-12 text-lg">
                  📊 Browse Assets
                </Button>
              </Link>
              <Link href="/portfolio">
                <Button variant="outline" className="w-full h-12 text-lg">
                  💼 Your Portfolio
                </Button>
              </Link>
              <Link href="/transactions">
                <Button variant="outline" className="w-full h-12 text-lg">
                  📜 History
                </Button>
              </Link>
              <Link href="/faq">
                <Button variant="outline" className="w-full h-12 text-lg">
                  ❓ Learn More
                </Button>
              </Link>
            </div>
          ) : (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
              <p className="text-slate-300 mb-4">
                Connect your wallet to get started
              </p>
              <Dialog
                open={showConnectDialog}
                onOpenChange={setShowConnectDialog}
              >
                <DialogTrigger asChild>
                  <Button size="lg">Connect Wallet Now</Button>
                </DialogTrigger>
              </Dialog>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <span>🎯</span> Trade 4 Assets
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-300">
              <p>
                Trade TRG stablecoin, CLV shares, ROO shares, and GOV bonds in a
                single marketplace.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <span>⚡</span> Fast Settlement
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-300">
              <p>
                Automatic order matching with atomic settlement. Your trades are
                executed instantly.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <span>🔒</span> Secure
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-300">
              <p>
                All transactions backed by smart contracts on the QBFT
                blockchain.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Price Guide */}
        {user && (
          <div className="mt-16 bg-slate-800 border border-slate-700 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Asset Prices</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { symbol: "TRG", price: "$1", name: "Stablecoin" },
                { symbol: "CLV", price: "$10", name: "Clove Shares" },
                { symbol: "ROO", price: "$10", name: "Rooibos Shares" },
                { symbol: "GOV", price: "$200", name: "Bonds" },
              ].map((asset) => (
                <Card
                  key={asset.symbol}
                  className="bg-slate-700 border-slate-600"
                >
                  <CardContent className="pt-6 text-center">
                    <div className="text-2xl font-bold text-white">
                      {asset.symbol}
                    </div>
                    <div className="text-sm text-slate-400">{asset.name}</div>
                    <div className="text-lg font-semibold text-green-400 mt-2">
                      {asset.price}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
