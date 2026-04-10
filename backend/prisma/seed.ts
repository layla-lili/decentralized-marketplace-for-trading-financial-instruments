import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📡 Seeding database...");
  // 1. Clear existing data (optional, for safety)
  // 2. Create 4 assets
  const assets = await Promise.all([
    prisma.asset.create({
      data: {
        name: "Triangle Token",
        symbol: "TRG",
        type: "STABLECOIN",
        contractAddress: "0x1234567890123456789012345678901234567890",
        decimals: 18,
      },
    }),
    prisma.asset.create({
      data: {
        name: "Clove Company Token",
        symbol: "CLV",
        type: "SHARE",
        contractAddress: "0x2345678901234567890123456789012345678901",
        decimals: 18,
      },
    }),
    prisma.asset.create({
      data: {
        name: "Roo Bond",
        symbol: "ROO",
        type: "BOND",
        contractAddress: "0x3456789012345678901234567890123456789012",
        decimals: 18,
      },
    }),
    prisma.asset.create({
      data: {
        name: "Governance Token",
        symbol: "GOV",
        type: "SHARE",
        contractAddress: "0x4567890123456789012345678901234567890123",
        decimals: 18,
      },
    }),
  ]);

  console.log("✓ Created assets", assets.length);

  // 3. Create 3 users: Aya, Beatriz, and Creator/Issuer
  const users = await Promise.all([
    prisma.user.create({
      data: {
        address: "0xaya123...", // Fake address
        legalName: "Aya Merchant",
      },
    }),
    prisma.user.create({
      data: {
        address: "0xbeatriz456...",
        legalName: "Beatriz Silva",
      },
    }),
    prisma.user.create({
      data: {
        address: "0xcreator789...",
        legalName: "Contract Creator",
      },
    }),
  ]);
  console.log("✓ Created users", users.length);

  // 4. Create platform balances according to specification
  // Distribution per spec:
  // - Aya: 200 TRG, 10 CLV, 2 GOV, 0 ROO
  // - Beatriz: 150 TRG, 0 CLV, 5 GOV, 20 ROO
  // - Creator: remainder of all assets
  // Distribution per specification
  const distribution: Record<string, Record<string, string>> = {
    aya: {
      TRG: "200",
      CLV: "10",
      GOV: "2",
      ROO: "0",
    },
    beatriz: {
      TRG: "150",
      CLV: "0",
      GOV: "5",
      ROO: "20",
    },
  };

  // Creator keeps remainder
  const creator = users[2]; // Assuming users[0]=Aya, users[1]=Beatriz, users[2]=Creator

  const balances: any = [];

  // Distribute to Aya and Beatriz
  for (const username of ["aya", "beatriz"]) {
    const user = users.find((u) =>
      username === "aya"
        ? u.legalName === "Aya Merchant"
        : u.legalName === "Beatriz Silva",
    );
    if (!user) continue;

    for (const asset of assets) {
      const amount = distribution[username][asset.symbol] || "0";
      balances.push({
        userId: user.id,
        assetId: asset.id,
        balance: amount,
        reserved: "0",
      });
    }
  }

  // Creator gets remainder
  const totalSupply: Record<string, number> = {
    TRG: 4000,
    CLV: 100,
    ROO: 100,
    GOV: 20,
  };

  for (const asset of assets) {
    let remaining = totalSupply[asset.symbol];

    // Subtract Aya's and Beatriz's amounts
    for (const username of ["aya", "beatriz"]) {
      remaining -= parseInt(distribution[username][asset.symbol] || "0", 10);
    }

    balances.push({
      userId: creator.id,
      assetId: asset.id,
      balance: remaining.toString(),
      reserved: "0",
    });
  }

  // 5. Create all platform balances
  await prisma.platformBalance.createMany({
    data: balances,
  });

  console.log("✓ Created platform balances", balances.length);

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
