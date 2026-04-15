import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📡 Seeding database...");
  // 1. Clear existing data (optional, for safety)
  // 2. Create 4 assets with REAL contract addresses from Phase 5 deployment
  const assets = await Promise.all([
    prisma.asset.create({
      data: {
        name: "Triangle Token",
        symbol: "TRG",
        type: "STABLECOIN",
        contractAddress: "0xAE519FC2Ba8e6fFE6473195c092bF1BAe986ff90",
        decimals: 18,
      },
    }),
    prisma.asset.create({
      data: {
        name: "Clove Company Token",
        symbol: "CLV",
        type: "SHARE",
        contractAddress: "0x73b647cbA2FE75Ba05B8e12ef8F8D6327D6367bF",
        decimals: 18,
      },
    }),
    prisma.asset.create({
      data: {
        name: "Roo Bond",
        symbol: "ROO",
        type: "BOND",
        contractAddress: "0x08425D9Df219f93d5763c3e85204cb5B4cE33aAa",
        decimals: 18,
      },
    }),
    prisma.asset.create({
      data: {
        name: "Governance Token",
        symbol: "GOV",
        type: "SHARE",
        contractAddress: "0x6E05f58eEddA592f34DD9105b1827f252c509De0",
        decimals: 18,
      },
    }),
  ]);

  console.log("✓ Created assets", assets.length);

  // 3. Create 3 users: Aya, Beatriz, and Creator/Issuer with real Ethereum-style addresses
  const users = await Promise.all([
    prisma.user.create({
      data: {
        walletAddress: "0x1111111111111111111111111111111111111111",
        email: "aya@platform.com",
        legalName: "Aya Merchant",
      },
    }),
    prisma.user.create({
      data: {
        walletAddress: "0x2222222222222222222222222222222222222222",
        email: "beatriz@platform.com",
        legalName: "Beatriz Silva",
      },
    }),
    prisma.user.create({
      data: {
        walletAddress: "0x19E7E376E7C213B7E7e7e46cc70A5dD086DAff2A",
        email: "creator@platform.com",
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
