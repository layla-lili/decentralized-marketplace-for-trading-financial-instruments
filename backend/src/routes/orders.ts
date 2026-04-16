//Create orders, list orders, cancel

import express from "express";
import { prisma } from "../db";
import { error } from "node:console";
import { matchOrder } from "../services/order-matching.service";

const router = express.Router();

//create BUY/SELL order
router.post("/", async (req, res) => {
  try {
    const { userId, assetSymbol, type, quantity, price } = req.body;

    //1.validate inputs
    if (!userId || !assetSymbol || !type || !quantity || !price) {
      return res.status(400).json({ error: "Missing required field" });
    }

    if (!["BUY", "SELL"].includes(type)) {
      return res.status(400).json({ error: "Type must be BUY or SELL" });
    }

    if (Number(quantity) <= 0 || Number(price) <= 0) {
      return res.status(400).json({
        error: "Quantity and price must be > 0",
      });
    }

    //2. Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    //3. Find asset
    const asset = await prisma.asset.findUnique({
      where: { symbol: assetSymbol },
    });

    if (!asset) {
      return res.status(404).json({ error: "Asset not found" });
    }

    //4. Check user has sufficient balance to reserve
    if (type === "BUY") {
      // BUY orders: check user has enough stablecoin (TRG)
      const stablecoinAsset = await prisma.asset.findUnique({
        where: { symbol: "TRG" },
      });

      const balance = await prisma.platformBalance.findUnique({
        where: {
          userId_assetId: {
            userId: user.id,
            assetId: stablecoinAsset!.id,
          },
        },
      });

      const available =
        BigInt(balance?.balance || "0") - BigInt(balance?.reserved || "0");
      if (available < BigInt(quantity) * BigInt(price)) {
        return res
          .status(400)
          .json({ error: "Insufficient stablecoin balance" });
      }
    } else {
      // SELL orders: check user has enough of the asset
      const sellerAssetBalance = await prisma.platformBalance.findUnique({
        where: {
          userId_assetId: {
            userId: user.id,
            assetId: asset.id,
          },
        },
      });

      const available =
        BigInt(sellerAssetBalance?.balance || "0") -
        BigInt(sellerAssetBalance?.reserved || "0");
      if (available < BigInt(quantity)) {
        return res.status(400).json({
          error: `Insufficient ${assetSymbol} balance. You have ${available.toString()} available.`,
        });
      }
    }

    //5. Reserve balance for the order
    if (type === "BUY") {
      // BUY: Reserve stablecoin (TRG) needed for payment
      const stablecoin = await prisma.asset.findUnique({
        where: { symbol: "TRG" },
      });

      const cost = (BigInt(quantity) * BigInt(price)).toString();
      const buyerStablecoinBalance = await prisma.platformBalance.findUnique({
        where: {
          userId_assetId: {
            userId: user.id,
            assetId: stablecoin!.id,
          },
        },
      });

      await prisma.platformBalance.update({
        where: {
          userId_assetId: {
            userId: user.id,
            assetId: stablecoin!.id,
          },
        },
        data: {
          reserved: (
            BigInt(buyerStablecoinBalance?.reserved || "0") + BigInt(cost)
          ).toString(),
        },
      });
    } else {
      // SELL: Reserve the asset being sold
      const sellerAssetBalance = await prisma.platformBalance.findUnique({
        where: {
          userId_assetId: {
            userId: user.id,
            assetId: asset.id,
          },
        },
      });

      await prisma.platformBalance.update({
        where: {
          userId_assetId: {
            userId: user.id,
            assetId: asset.id,
          },
        },
        data: {
          reserved: (
            BigInt(sellerAssetBalance?.reserved || "0") + BigInt(quantity)
          ).toString(),
        },
      });
    }
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        assetId: asset.id,
        type,
        quantity,
        price,
        status: "PENDING",
      },
    });

    // NEW: Try to match immediately!
    const matchedOrder = await matchOrder(order);

    res.status(201).json({
      orderId: matchedOrder.id,
      ...matchedOrder,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ error: "Error creating order" });
  }
});

//List open orders
router.get("/:symbol", async (req, res) => {
  try {
    const { symbol } = req.params;
    const asset = await prisma.asset.findUnique({
      where: { symbol },
    });
    if (!asset) {
      return res.status(404).json({ error: "Asset not found" });
    }

    //2. Get all PENDING orders for this asset
    const orders = await prisma.order.findMany({
      where: {
        assetId: asset.id,
        status: "PENDING",
      },
      include: {
        user: {
          select: { id: true, walletAddress: true, legalName: true },
        },
      },

      orderBy: { createdAt: "desc" },
    });

    // Return formatted orders
    const formattedOrders = orders.map((order) => ({
      id: order.id,
      userId: order.userId,
      assetId: order.assetId,
      symbol: symbol,
      type: order.type,
      quantity: order.quantity.toString(),
      price: order.price.toString(),
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    }));

    res.json(formattedOrders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({
      error: "Error fetching orders",
    });
  }
});

//order book(top bids/asks)
router.get("/:symbol/book", async (req, res) => {
  try {
    const { symbol } = req.params;

    //. Find asset
    const asset = await prisma.asset.findUnique({
      where: { symbol },
    });
    if (!asset) {
      return res.status(404).json({ error: "Asset not found" });
    }

    // 2. Get best BUY orders (highest price first)
    const bids = await prisma.order.findMany({
      where: {
        assetId: asset.id,
        type: "BUY",
        status: "PENDING",
      },
      select: {
        id: true,
        price: true,
        quantity: true,
        user: { select: { id: true, walletAddress: true } },
      },
      orderBy: { price: "desc" },
      take: 10,
    });

    //3. Get best SELL orders (lowes price first)
    const asks = await prisma.order.findMany({
      where: {
        assetId: asset.id,
        type: "SELL",
        status: "PENDING",
      },
      select: {
        id: true,
        price: true,
        quantity: true,
        user: { select: { id: true, walletAddress: true } },
      },
      orderBy: { price: "asc" },
      take: 10,
    });

    res.json({ symbol, buys: bids, sells: asks });
  } catch (error) {
    console.error("Error fetching order book:", error);
    res.status(500).json({ error: "Error fetching order book" });
  }
});

//cancel order
router.post("/:orderId/cancel", async (req, res) => {
  try {
    const { orderId } = req.params;
    const { userId } = req.body;

    //1. Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    //2. Find order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    //3. check user owns this order
    if (order.userId !== user.id) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    //4.check order is still pending
    if (order.status !== "PENDING") {
      return res
        .status(400)
        .json({ error: `Cannot cancel ${order.status} order` });
    }

    //5. Unreserve the balance
    const asset = await prisma.asset.findUnique({
      where: { id: order.assetId },
    });

    if (asset) {
      if (order.type === "BUY") {
        // BUY order: unreserve stablecoin (TRG)
        const stablecoin = await prisma.asset.findUnique({
          where: { symbol: "TRG" },
        });
        const cost = (BigInt(order.quantity) * BigInt(order.price)).toString();
        const buyerStablecoinBalance = await prisma.platformBalance.findUnique({
          where: {
            userId_assetId: {
              userId: user.id,
              assetId: stablecoin!.id,
            },
          },
        });
        const newReserved =
          BigInt(buyerStablecoinBalance?.reserved || "0") - BigInt(cost);
        await prisma.platformBalance.update({
          where: {
            userId_assetId: {
              userId: user.id,
              assetId: stablecoin!.id,
            },
          },
          data: {
            reserved: newReserved >= 0n ? newReserved.toString() : "0",
          },
        });
      } else {
        // SELL order: unreserve the asset
        const sellerAssetBalance = await prisma.platformBalance.findUnique({
          where: {
            userId_assetId: {
              userId: user.id,
              assetId: order.assetId,
            },
          },
        });
        const newReserved =
          BigInt(sellerAssetBalance?.reserved || "0") - BigInt(order.quantity);
        await prisma.platformBalance.update({
          where: {
            userId_assetId: {
              userId: user.id,
              assetId: order.assetId,
            },
          },
          data: {
            reserved: newReserved >= 0n ? newReserved.toString() : "0",
          },
        });
      }
    }

    //6. Cancel order
    const Cancelled = await prisma.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    });

    res.json(Cancelled);
  } catch (error) {
    console.error("Error cancelling order:", error);
    res.status(500).json({ error: "Error cancelling order" });
  }
});

export { router as ordersRouter };
