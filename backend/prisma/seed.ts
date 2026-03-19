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
        name: "Clearview Token",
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

  // 3. Create 2 users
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
  ]);
  console.log("✓ Created users", users.length);
  // 4. Create platform balances
  for (const user of users) {
    for (const asset of assets) {
      await prisma.platformBalance.create({
        data: {
          userId: user.id,
          assetId: asset.id,
          balance: "1000", // 1000 tokens as string (important!)
          reserved: "0",
        },
      });
    }
  }
  // 5. Close database connection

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
