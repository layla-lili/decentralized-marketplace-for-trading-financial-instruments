import express from "express";
import { prisma } from "../db";

const router = express.Router();

// List all trades
router.get("/", async (req, res) => {
  try {
    const trades = await prisma.trade.findMany({
      include: {
        asset: true,
        buyOrder: true,
        sellOrder: true,
      },
      orderBy: {
        timestamp: "desc",
      },
    });

    res.json(trades);
  } catch (error) {
    console.error("Error fetching trades:", error);
    res.status(500).json({ error: "Error fetching trades" });
  }
});

// Get user's trades
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const trades = await prisma.trade.findMany({
      where: {
        OR: [
          { buyOrder: { userId: user.id } },
          { sellOrder: { userId: user.id } },
        ],
      },
      include: {
        asset: true,
        buyOrder: true,
        sellOrder: true,
      },
      orderBy: {
        timestamp: "desc",
      },
    });

    res.json({ walletAddress: user.walletAddress, trades });
  } catch (error) {
    console.error("Error fetching user trades:", error);
    res.status(500).json({ error: "Error fetching user trades" });
  }
});

export default router;
