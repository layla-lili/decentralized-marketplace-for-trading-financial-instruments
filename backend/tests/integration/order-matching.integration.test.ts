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
      throw new Error(`API call failed: ${response.statusText}`);
    }
    return response.json();
  }

  // Test addresses from seeding
  const AYA_ADDRESS = "0xaya123...";
  const BEATRIZ_ADDRESS = "0xbeatriz456...";
  const CHARLIE_ADDRESS = "0xcharlie789";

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
    it("should match BUY 100 CLV @ $10 with SELL 100 CLV @ $8", async () => {
      // Create BUY order
      const buyResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: AYA_ADDRESS,
        assetSymbol: "CLV",
        type: "BUY",
        quantity: "100",
        price: "10",
      });

      expect(buyResponse.status).to.equal("PENDING");
      expect(buyResponse.quantity).to.equal("100");

      // Create SELL order (should auto-match)
      const sellResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: BEATRIZ_ADDRESS,
        assetSymbol: "CLV",
        type: "SELL",
        quantity: "100",
        price: "8",
      });

      expect(sellResponse.status).to.equal("FILLED");
      expect(sellResponse.quantity).to.equal("0");

      // Verify Aya's balances
      const ayaBalances = await apiCall(
        "GET",
        `${API_URL}/users/${AYA_ADDRESS}/balances`,
      );
      const ayaTrg = ayaBalances.balances.find(
        (b: any) => b.asset.symbol === "TRG",
      );
      const ayaClv = ayaBalances.balances.find(
        (b: any) => b.asset.symbol === "CLV",
      );

      expect(ayaTrg.balance).to.equal("200"); // Paid 800 TRG (100 × $8 at maker price)
      expect(ayaClv.balance).to.equal("1100"); // Gained 100 CLV

      // Verify Beatriz's balances
      const beatrizBalances = await apiCall(
        "GET",
        `${API_URL}/users/${BEATRIZ_ADDRESS}/balances`,
      );
      const beatrizTrg = beatrizBalances.balances.find(
        (b: any) => b.asset.symbol === "TRG",
      );
      const beatrizClv = beatrizBalances.balances.find(
        (b: any) => b.asset.symbol === "CLV",
      );

      expect(beatrizTrg.balance).to.equal("1800"); // Received 800 TRG
      expect(beatrizClv.balance).to.equal("900"); // Lost 100 CLV

      // Verify trade created
      const tradesResponse = await apiCall("GET", `${API_URL}/trades`);
      expect(tradesResponse).to.have.length.greaterThan(0);

      const trade = tradesResponse[tradesResponse.length - 1];
      expect(trade.quantity).to.equal("100");
      expect(trade.price).to.equal("8"); // Maker's price
    });
  });

  describe("TEST 2: Partial Fill", () => {
    it("should partially fill when quantities mismatch", async () => {
      // BUY 150, then SELL 100
      const buyResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: CHARLIE_ADDRESS,
        assetSymbol: "ROO",
        type: "BUY",
        quantity: "150",
        price: "12",
      });

      expect(buyResponse.status).to.equal("PENDING");

      const sellResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: "0xdiana012",
        assetSymbol: "ROO",
        type: "SELL",
        quantity: "100",
        price: "11",
      });

      expect(sellResponse.status).to.equal("FILLED");

      // Check Charlie's order (should be PARTIALLY_FILLED)
      const ordersResponse = await apiCall("GET", `${API_URL}/orders/ROO`);
      const charlieOrder = ordersResponse.find(
        (o: any) => o.userId === CHARLIE_ADDRESS,
      );

      expect(charlieOrder.status).to.match(/FILLED|PARTIALLY_FILLED/);
      expect(parseInt(charlieOrder.quantity)).to.be.lessThan(150);
    });
  });

  describe("TEST 3: No Match (Price Incompatible)", () => {
    it("should not match when BUY price < SELL price", async () => {
      // BUY @ $5, SELL @ $10
      const buyResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: "0xeve345",
        assetSymbol: "GOV",
        type: "BUY",
        quantity: "50",
        price: "5",
      });

      expect(buyResponse.status).to.equal("PENDING");

      const sellResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: "0xfrank678",
        assetSymbol: "GOV",
        type: "SELL",
        quantity: "50",
        price: "10",
      });

      expect(sellResponse.status).to.equal("PENDING"); // Should NOT be filled
      expect(sellResponse.quantity).to.equal("50"); // Quantity unchanged

      // Verify no trade created (or no new trade)
      const tradesResponse = await apiCall("GET", `${API_URL}/trades`);
      const gobTrades = tradesResponse.filter(
        (t: any) => t.asset.symbol === "GOV",
      );
      expect(gobTrades).to.have.length(0);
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
      // Create an order
      const createResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: "0xtest123",
        assetSymbol: "CLV",
        type: "BUY",
        quantity: "50",
        price: "10",
      });

      const orderId = createResponse.id;

      // Get balances before cancel
      const beforeCancel = await apiCall(
        "GET",
        `${API_URL}/users/0xtest123/balances`,
      );
      const trg = beforeCancel.balances.find(
        (b: any) => b.asset.symbol === "TRG",
      );
      const reservedBefore = BigInt(trg.reserved || "0");

      // Cancel order
      await apiCall("POST", `${API_URL}/orders/${orderId}/cancel`, {
        userAddress: "0xtest123",
      });

      // Get balances after cancel
      const afterCancel = await apiCall(
        "GET",
        `${API_URL}/users/0xtest123/balances`,
      );
      const trgAfter = afterCancel.balances.find(
        (b: any) => b.asset.symbol === "TRG",
      );
      const reservedAfter = BigInt(trgAfter.reserved || "0");

      expect(reservedAfter <= reservedBefore).to.be.true;
    });
  });
});
