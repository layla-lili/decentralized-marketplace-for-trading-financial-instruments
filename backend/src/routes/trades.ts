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
router.get("/user/:address", async (req, res) => {
  try {
    const { address } = req.params;

    const user = await prisma.user.findUnique({
      where: { address },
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

    res.json({ address, trades });
  } catch (error) {
    console.error("Error fetching user trades:", error);
    res.status(500).json({ error: "Error fetching user trades" });
  }
});

export default router;
