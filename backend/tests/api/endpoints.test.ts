import { expect } from "chai";

describe("API Endpoints - Full Integration", () => {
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
        `API call failed: ${response.statusText} - ${text.substring(0, 200)}`,
      );
    }
    return response.json();
  }

  before(async () => {
    console.log("Waiting for API to be ready...");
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

  describe("User Routes", () => {
    it("GET /users/:address - should return user with balances", async () => {
      const response = await apiCall("GET", `${API_URL}/users/0xaya123...`);

      expect(response).to.have.property("address");
      expect(response).to.have.property("balances");
      expect(response.balances).to.be.an("array");
    });

    it("POST /users/register - should create new user", async () => {
      const response = await apiCall("POST", `${API_URL}/users/register`, {
        address: "0xnewuser" + Date.now(),
        legalName: "Test User",
      });

      expect(response).to.have.property("address");
    });

    it("GET /users/:address/balances - should return detailed balances", async () => {
      const response = await apiCall(
        "GET",
        `${API_URL}/users/0xaya123.../balances`,
      );

      expect(response).to.have.property("balances");
      expect(response.balances).to.be.an("array");

      response.balances.forEach((balance: any) => {
        expect(balance).to.have.property("asset");
        expect(balance).to.have.property("balance");
        expect(balance).to.have.property("reserved");
      });
    });
  });

  describe("Order Routes", () => {
    it("POST /orders - should create order", async () => {
      // Use Creator who has 3650 TRG (can afford 10 CLV @ $10 = 100 TRG reserve)
      const response = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: "0xcreator789...",
        assetSymbol: "CLV",
        type: "BUY",
        quantity: "10",
        price: "10",
      });

      expect(response).to.have.property("id");
      expect(response).to.have.property("status");
      expect(response).to.have.property("quantity");
    });

    it("GET /orders/:symbol - should list pending orders", async () => {
      const response = await apiCall("GET", `${API_URL}/orders/CLV`);

      expect(response).to.have.property("orders");
      expect(response.orders).to.be.an("array");
    });

    it("GET /orders/:symbol/book - should return order book", async () => {
      const response = await apiCall("GET", `${API_URL}/orders/CLV/book`);

      expect(response).to.have.property("symbol");
      expect(response).to.have.property("bids");
      expect(response).to.have.property("asks");
      expect(response.bids).to.be.an("array");
      expect(response.asks).to.be.an("array");
    });

    it("POST /orders/:orderId/cancel - should cancel order", async () => {
      // First create an order
      const createResponse = await apiCall("POST", `${API_URL}/orders`, {
        userAddress: "0xbeatriz456...",
        assetSymbol: "ROO",
        type: "BUY",
        quantity: "10",
        price: "5",
      });

      const orderId = createResponse.id;

      // Then cancel it
      const cancelResponse = await apiCall(
        "POST",
        `${API_URL}/orders/${orderId}/cancel`,
        {
          userAddress: "0xbeatriz456...",
        },
      );

      expect(cancelResponse.status).to.equal("CANCELLED");
    });
  });

  describe("Trades Routes", () => {
    it("GET /trades - should list all trades", async () => {
      const response = await apiCall("GET", `${API_URL}/trades`);

      expect(response).to.be.an("array");
    });

    it("GET /trades/user/:address - should list user trades", async () => {
      const response = await apiCall(
        "GET",
        `${API_URL}/trades/user/0xaya123...`,
      );

      // Response is { address, trades: [...] }
      expect(response).to.have.property("address");
      expect(response).to.have.property("trades");
      expect(response.trades).to.be.an("array");

      response.trades.forEach((trade: any) => {
        expect(trade).to.have.property("quantity");
        expect(trade).to.have.property("price");
      });
    });
  });
});
