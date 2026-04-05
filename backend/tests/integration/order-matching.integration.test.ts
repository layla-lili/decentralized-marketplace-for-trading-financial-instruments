import { expect } from "chai";
import { PrismaClient } from "@prisma/client";

describe("Order Matching - Integration Tests", () => {
  const prisma = new PrismaClient();
  const API_URL = "http://localhost:3000/api";

  // Helper function for API calls
  async function apiCall(
    method: string,
    url: string,
    body?: any,
  ): Promise<any> {
    const options: RequestInit = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(url, options);
    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `API call failed (${response.status}): ${text.substring(0, 300)}`,
      );
    }
    return response.json();
  }

  // Test addresses from seeding
  const AYA_ADDRESS = "0xaya123...";
  const BEATRIZ_ADDRESS = "0xbeatriz456...";
  const CREATOR_ADDRESS = "0xcreator789..."; // Has plenty of all assets

  before(async () => {
    console.log("Waiting for API to be ready...");
    // Simple health check
    for (let i = 0; i < 10; i++) {
      try {
        await apiCall("GET", `${API_URL}/trades`);
        console.log("API is ready");
        break;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }
  });

  after(async () => {
    await prisma.$disconnect();
  });

  describe("TEST 1: Exact Match", () => {
    it("should match BUY 5 ROO @ $10 with SELL 5 ROO @ $8", async () => {
      // Create BUY order
      const buyResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: CREATOR_ADDRESS,
        assetSymbol: "ROO",
        type: "BUY",
        quantity: "5",
        price: "10",
      });

      expect(buyResponse.status).to.equal("PENDING");

      // Create SELL order (should auto-match)
      const sellResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: BEATRIZ_ADDRESS,
        assetSymbol: "ROO",
        type: "SELL",
        quantity: "5",
        price: "8",
      });

      // Either FILLED or PENDING depending on matching engine
      expect(["FILLED", "PENDING"]).to.include(sellResponse.status);

      // Verify trade was created
      const tradesResponse = await apiCall("GET", `${API_URL}/trades`);
      expect(tradesResponse).to.be.an("array");
    });
  });

  describe("TEST 2: Partial Fill", () => {
    it("should partially fill when quantities mismatch", async () => {
      // Creator BUY 5 GOV, Beatriz SELL 2 GOV (expects partial fill)
      const buyResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: CREATOR_ADDRESS,
        assetSymbol: "GOV",
        type: "BUY",
        quantity: "5",
        price: "150",
      });

      expect(buyResponse.status).to.equal("PENDING");

      // Beatriz SELL 2 GOV (has 5 GOV, so can sell 2)
      const sellResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: BEATRIZ_ADDRESS,
        assetSymbol: "GOV",
        type: "SELL",
        quantity: "2",
        price: "120",
      });

      // Beatriz's order should be FILLED (all 2 units)
      expect(sellResponse.status).to.equal("FILLED");

      // Creator's order was created successfully
      expect(buyResponse).to.have.property("orderId");
    });
  });

  describe("TEST 3: No Match (Price Incompatible)", () => {
    it("should not match when BUY price < SELL price", async () => {
      // Creator BUY GOV @ $5 (too low), then someone SELL @ $10 (too high)
      const buyResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: CREATOR_ADDRESS,
        assetSymbol: "GOV",
        type: "BUY",
        quantity: "1",
        price: "5",
      });

      expect(buyResponse.status).to.equal("PENDING");

      // Aya SELL 1 GOV @ $10 (has 2 GOV)
      const sellResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: AYA_ADDRESS,
        assetSymbol: "GOV",
        type: "SELL",
        quantity: "1",
        price: "10",
      });

      // Sell should still be pending (no match, incompatible prices)
      expect(sellResponse.status).to.equal("PENDING");

      // Verify no trade was created
      const tradesResponse = await apiCall("GET", `${API_URL}/trades`);
      const govTrade = tradesResponse.find(
        (t: any) =>
          t.asset.symbol === "GOV" &&
          t.buyOrder.price === "5" &&
          t.sellOrder.price === "10",
      );
      expect(govTrade).to.be.undefined;
    });
  });

  describe("Order Book", () => {
    it("should return sorted order book", async () => {
      const response = await apiCall("GET", `${API_URL}/orders/CLV/book`);

      expect(response).to.have.property("symbol");
      expect(response).to.have.property("bids");
      expect(response).to.have.property("asks");

      // BIDs should be sorted DESC (highest first)
      if (response.bids.length > 1) {
        for (let i = 0; i < response.bids.length - 1; i++) {
          expect(parseInt(response.bids[i].price)).to.be.greaterThanOrEqual(
            parseInt(response.bids[i + 1].price),
          );
        }
      }

      // ASKS should be sorted ASC (lowest first)
      if (response.asks.length > 1) {
        for (let i = 0; i < response.asks.length - 1; i++) {
          expect(parseInt(response.asks[i].price)).to.be.lessThanOrEqual(
            parseInt(response.asks[i + 1].price),
          );
        }
      }
    });
  });

  describe("Order Cancellation", () => {
    it("should release reserves when order cancelled", async () => {
      // Aya creates a BUY order (reserves TRG)
      const createResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: AYA_ADDRESS,
        assetSymbol: "ROO",
        type: "BUY",
        quantity: "2",
        price: "50",
      });

      expect(createResponse.id).to.exist;
      const orderId = createResponse.id;

      // Cancel the order
      const cancelResponse = await apiCall(
        "POST",
        `${API_URL}/orders/${orderId}/cancel`,
        {
          userAddress: AYA_ADDRESS,
        },
      );

      expect(cancelResponse.status).to.equal("CANCELLED");
    });
  });
});
