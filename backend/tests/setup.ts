import { execSync, spawn } from "child_process";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let serverProcess: any;

export const mochaHooks = {
  async beforeAll(this: any) {
    this.timeout(60000);

    console.log("\n🗑️  Resetting database...");
    try {
      execSync("npm run prisma:reset -- --force", { stdio: "inherit" });
      console.log("✅ Database reset successfully");
    } catch (error) {
      console.error("❌ Failed to reset database:", error);
      throw error;
    }

    console.log("\n🌱 Seeding database...");
    try {
      execSync("npm run prisma:seed", { stdio: "inherit" });
      console.log("✅ Database seeded successfully\n");
    } catch (error) {
      console.error("❌ Failed to seed database:", error);
      throw error;
    }

    console.log("🚀 Starting Express server...");
    try {
      serverProcess = spawn("npm", ["run", "dev"], {
        stdio: "pipe",
        detached: true,
      });

      await sleep(4000);
      console.log("✅ Express server started on localhost:3000\n");
    } catch (error) {
      console.error("❌ Failed to start server:", error);
      throw error;
    }
  },

  async afterAll() {
    if (serverProcess) {
      console.log("\n🛑 Stopping Express server...");
      try {
        process.kill(-serverProcess.pid);
      } catch (error) {
        // Process might already be dead
      }
      await sleep(500);
    }
  },
};
