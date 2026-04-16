import express from "express";
import { publicClient, walletClient } from "../lib/blockchain/provider";
import { contracts } from "../lib/contracts/index";
import { prisma } from "../db";
import { parseUnits } from "viem";

export const transfersRouter = express.Router();

// Withdrawal: User withdraws from platform vault
transfersRouter.post("/withdrawals", async (req, res) => {
  try {
    const { userId, assetSymbol, amount } = req.body;

    // 1. Validate inputs
    if (!userId || !assetSymbol || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // 2. Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // 3. Find asset
    const asset = await prisma.asset.findUnique({
      where: { symbol: assetSymbol },
    });

    if (!asset) {
      return res.status(404).json({ error: "Asset not found" });
    }

    // 4. Check user has no pending orders
    const pendingOrders = await prisma.order.findMany({
      where: {
        userId: user.id,
        status: "PENDING",
      },
    });

    if (pendingOrders.length > 0) {
      return res.status(400).json({
        error:
          "Cannot withdraw while pending orders exist. Please cancel pending orders first.",
      });
    }

    // 5. Check user has sufficient balance
    const balance = await prisma.platformBalance.findUnique({
      where: {
        userId_assetId: {
          userId: user.id,
          assetId: asset.id,
        },
      },
    });

    const availableBalance =
      BigInt(balance?.balance || "0") - BigInt(balance?.reserved || "0");
    const withdrawAmount = BigInt(amount);

    if (availableBalance < withdrawAmount) {
      return res.status(400).json({
        error: `Insufficient balance. Available: ${availableBalance.toString()}`,
      });
    }

    // 6. Call Vault contract to withdraw
    const tokenAddress = asset.contractAddress as `0x${string}`;
    const vaultContract = contracts.VAULT;

    const txHash = await vaultContract.write.operateWithdrawal(
      [user.walletAddress as `0x${string}`, tokenAddress, withdrawAmount],
      {
        account: walletClient.account,
      },
    );

    // 7. Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        userId: user.id,
        action: "WITHDRAWAL",
        tokenType: assetSymbol,
        amount: amount,
        status: "CONFIRMED",
        txHash: txHash,
      },
    });

    // 8. Update user balance (deduct withdrawal)
    await prisma.platformBalance.update({
      where: {
        userId_assetId: {
          userId: user.id,
          assetId: asset.id,
        },
      },
      data: {
        balance: (availableBalance - withdrawAmount).toString(),
      },
    });

    res.json({
      transactionId: transaction.id,
      transactionHash: txHash,
      status: "CONFIRMED",
      amount: amount,
      asset: assetSymbol,
      recipientAddress: user.walletAddress,
    });
  } catch (error) {
    console.error("Withdrawal error:", error);
    res
      .status(500)
      .json({ error: "Withdrawal failed", details: (error as any).message });
  }
});

// Deposit: Platform records deposit from user (called after user sends to vault)
transfersRouter.post("/deposits", async (req, res) => {
  try {
    const { userId, assetSymbol, amount, txHash } = req.body;

    // 1. Validate inputs
    if (!userId || !assetSymbol || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // 2. Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // 3. Find asset
    const asset = await prisma.asset.findUnique({
      where: { symbol: assetSymbol },
    });

    if (!asset) {
      return res.status(404).json({ error: "Asset not found" });
    }

    // 4. Verify transaction on blockchain (if txHash provided)
    if (txHash) {
      try {
        const receipt = await publicClient.getTransactionReceipt({
          hash: txHash as `0x${string}`,
        });

        if (!receipt || receipt.status !== "success") {
          return res
            .status(400)
            .json({ error: "Transaction verification failed" });
        }
      } catch (err) {
        console.warn("Failed to verify transaction:", err);
        // Continue anyway for now
      }
    }

    // 5. Get current balance
    const currentBalance = await prisma.platformBalance.findUnique({
      where: {
        userId_assetId: {
          userId: user.id,
          assetId: asset.id,
        },
      },
    });

    // 6. Update balance (add deposit)
    const newBalance = (
      BigInt(currentBalance?.balance || "0") + BigInt(amount)
    ).toString();
    await prisma.platformBalance.update({
      where: {
        userId_assetId: {
          userId: user.id,
          assetId: asset.id,
        },
      },
      data: {
        balance: newBalance,
      },
    });

    // 7. Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        userId: user.id,
        action: "DEPOSIT",
        tokenType: assetSymbol,
        amount: amount,
        status: "CONFIRMED",
        txHash: txHash || null,
      },
    });

    res.json({
      transactionId: transaction.id,
      status: "CONFIRMED",
      amount: amount,
      asset: assetSymbol,
      newBalance: newBalance,
    });
  } catch (error) {
    console.error("Deposit error:", error);
    res
      .status(500)
      .json({ error: "Deposit failed", details: (error as any).message });
  }
});

export default transfersRouter;
