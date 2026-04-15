import express from "express";
import { publicClient, walletClient } from "../lib/blockchain/provider";
import { contracts } from "../lib/contracts";
import { prisma } from "../db";
import { parseEther } from "viem";

export const transfersRouter = express.Router();

transfersRouter.post("/", async (req, res) => {
  try {
    const { userId, toAddress, token, amount } = req.body;

    // Validate user exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(403).json({ error: "User not found" });
    }

    const fromAddress = user.walletAddress;

    // Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        userId,
        action: "TRANSFER",
        tokenType: token,
        amount: parseEther(amount).toString(),
        status: "PENDING",
      },
    });

    // Execute transfer on QBFT (would need signer setup)
    // This is simplified - actual implementation needs proper signing

    res.json({ transactionId: transaction.id, status: "PENDING" });
  } catch (error) {
    console.error("Transfer error:", error);
    res.status(500).json({ error: "Transfer failed" });
  }
});
