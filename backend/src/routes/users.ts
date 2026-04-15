//User registration, profile, balances
import express from "express";
import { prisma } from "../db";
import { error } from "node:console";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { walletAddress, email, legalName } = req.body;
    //validate
    if (!walletAddress || !email || !legalName) {
      return res.status(400).json({
        error: "Missing walletAddress, email, or legalName",
      });
    }

    //create user
    const user = await prisma.user.create({
      data: { walletAddress, email, legalName },
    });

    res.status(201).json(user);
  } catch (error: any) {
    console.error(error);

    //Handle duplicate walletAddress or email
    if (error.code === "P2002") {
      return res.status(409).json({
        error: "Wallet address or email already exists",
      });
    }

    res.status(500).json({ error: "Error creating user" });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { balances: true, platformBalances: true },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Error fetching user" });
  }
});

router.get("/:userId/balances", async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        balances: true,
        platformBalances: {
          include: { asset: true },
        },
      },
    });
    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    res.json({
      walletAddress: user.walletAddress,
      balances: user.balances,
      platformBalances: user.platformBalances,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Error fetching balances",
    });
  }
});

export { router as usersRouter };
