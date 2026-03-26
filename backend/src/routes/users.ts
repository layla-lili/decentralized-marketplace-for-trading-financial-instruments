//User registration, profile, balances
import express from "express";
import { prisma } from "../db";
import { error } from "node:console";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { address, legalName } = req.body;
    //validate
    if (!address || !legalName) {
      return res.status(400).json({
        error: "Missing address or legalName",
      });
    }

    //create user
    const user = await prisma.user.create({
      data: { address, legalName },
    });

    res.status(201).json(user);
  } catch (error: any) {
    console.error(error);

    //Handle duplicate address
    if (error.code === "P2002") {
      return res.status(409).json({
        error: "Address already exists",
      });
    }

    res.status(500).json({ error: "Error creating user" });
  }
});

router.get("/:address", async (req, res) => {
  try {
    const { address } = req.params;

    const user = await prisma.user.findUnique({
      where: { address },
      include: { balances: true },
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


router.get("/:address/balances", async (req, res) => {
  try {
    const { address } = req.params;
    const user = await prisma.user.findUnique({
      where: { address },
      include: {
        balances: {
          include: { asset: true },
        },
      },
    });
    if (!user) {
      return res.status(404).json({
        error: "User npt found",
      });
    }

    res.json({
      address: user.address,
      balances: user.balances,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Error fetching balances",
    });
  }
});

export { router as usersRouter };
