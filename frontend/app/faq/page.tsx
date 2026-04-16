"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What is FinEx?",
    answer:
      "FinEx is a decentralized marketplace for trading financial instruments on the QBFT blockchain. You can trade four types of assets: TRG stablecoin, CLV shares (Clove Company), ROO shares (Rooibos Limited), and GOV bonds.",
  },
  {
    question: "How do I connect my wallet?",
    answer:
      'Click "Connect Wallet" on the homepage and enter your Ethereum wallet address, legal name, and email. Your address-based account is created instantly. No gas fees required!',
  },
  {
    question: "What are the 4 assets I can trade?",
    answer: `
      1. TRG - A stablecoin (always worth $1)
      2. CLV - Clove Company shares (trading around $10)
      3. ROO - Rooibos Limited shares (trading around $10)
      4. GOV - Government bonds (trading around $200)
    `,
  },
  {
    question: "How do orders work?",
    answer:
      "You can create a BUY or SELL order for any asset at any price. Your order enters the marketplace and waits for a matching counter-order. When a match is found, the trade executes automatically. Your balance is reserved until the order completes or is cancelled.",
  },
  {
    question: "What is the order matching engine?",
    answer:
      "The order matching engine automatically matches buy and sell orders. If you create a BUY order at $10 and someone has a SELL order at $9, they will match at the $9 price (the seller's price takes priority). All matches are final and atomic.",
  },
  {
    question: 'What does "reserved balance" mean?',
    answer:
      "When you create an order, your balance is temporarily reserved to guarantee you can fulfill it. If you place a buy order for 10 units at $5, the system reserves 50 TRG from your balance. Once the order fills, the balance is settled. If you cancel the order, the balance is released.",
  },
  {
    question: "Can I cancel my orders?",
    answer:
      "Yes! You can cancel any pending order from the Assets page. When you cancel, your reserved balance is immediately released and available again.",
  },
  {
    question: "How do dividends work (for CLV and ROO)?",
    answer:
      "CLV and ROO shares support dividend payouts. The issuer can send TRG to all shareholders proportionally. Dividends are distributions, not automatic yields.",
  },
  {
    question: "What are the default prices?",
    answer:
      "The default reference prices are: TRG=$1, CLV=$10, ROO=$10, GOV=$200. These are starting prices—the actual market price depends on supply and demand in the order book.",
  },
  {
    question: "How do I withdraw funds?",
    answer:
      "Withdrawal functionality is coming in Phase 7. Once enabled, you can request to withdraw assets back to your blockchain wallet. The platform vault will authorize and execute the transfer.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes! All trades are backed by smart contracts on the QBFT blockchain. Your account is secured by your wallet address. We never hold your private keys.",
  },
  {
    question: "What is QBFT?",
    answer:
      "QBFT (Quorum Byzantine Fault Tolerant) is a consensus mechanism running on our private blockchain. It ensures all transactions are valid and immutable. The network has 5 validators ensuring security and decentralization.",
  },
];

export default function FAQPage() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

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
            <Link href="/transactions">
              <Button variant="outline" size="sm">
                History
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-slate-300">
            Everything you need to know about FinEx
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {FAQ_ITEMS.map((item, index) => (
            <Card
              key={index}
              className="bg-slate-800 border-slate-700 cursor-pointer hover:border-slate-600 transition"
              onClick={() =>
                setExpandedIndex(expandedIndex === index ? null : index)
              }
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-white flex items-center justify-between">
                  <span>{item.question}</span>
                  <span className="text-xl text-slate-400">
                    {expandedIndex === index ? "−" : "+"}
                  </span>
                </CardTitle>
              </CardHeader>
              {expandedIndex === index && (
                <CardContent className="text-slate-300 whitespace-pre-wrap">
                  {item.answer}
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {/* Contact Section */}
        <div className="mt-16 bg-slate-800 border border-slate-700 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-4">
            Still have questions?
          </h2>
          <p className="text-slate-300 mb-6">
            Contact our support team or check out the documentation for more
            details.
          </p>
          <div className="flex gap-4">
            <Link href="/">
              <Button>Back to Home</Button>
            </Link>
            <Button variant="outline">Email Support</Button>
          </div>
        </div>
      </main>
    </div>
  );
}
