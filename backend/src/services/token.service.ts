import { prisma } from "../db";
import { contracts, getBalance, getDecimals } from "../lib/contracts";

export class TokenService {
  async getBalance(token: string, userAddress: string) {
    try {
      const balance = await getBalance(token, userAddress);
      const decimals = await getDecimals(token);
      const balanceBigInt = BigInt(balance as unknown as number | string);
      return {
        token,
        balance: balanceBigInt.toString(),
        decimals,
        formatted:
          Number(balanceBigInt) / Math.pow(10, decimals as unknown as number),
      };
    } catch (error) {
      console.error(`Error getting ${token} balance:`, error);
      throw error;
    }
  }

  async syncUserBalances(userId: string, walletAddress: string) {
    const tokens = ["TRG", "CLV", "ROO", "GOV"];

    for (const token of tokens) {
      const balance = await getBalance(token, walletAddress);
      const balanceBigInt = BigInt(balance as unknown as number | string);

      await prisma.balance.upsert({
        where: {
          userId_tokenType: { userId, tokenType: token },
        },
        update: { amount: balanceBigInt.toString() },
        create: { userId, tokenType: token, amount: balanceBigInt.toString() },
      });
    }
  }

  async getAllTokenPrices() {
    return {
      TRG: "1.0", // 1 ETH per TRG
      CLV: "0.5", // Example prices
      ROO: "0.75",
      GOV: "2.0",
    };
  }
}

export const tokenService = new TokenService();
