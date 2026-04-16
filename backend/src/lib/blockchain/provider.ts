import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { defineChain } from "viem";

// Define QBFT chain
const qbft = defineChain({
  id: 31337,
  name: "QBFT-Local",
  network: "qbft",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: [process.env.RPC_URL || "http://localhost:8005"] },
    public: { http: [process.env.RPC_URL || "http://localhost:8005"] },
  },
});

export const publicClient = createPublicClient({
  chain: qbft,
  transport: http(process.env.RPC_URL),
});

// Platform operator account for signing transactions
const platformAccount = privateKeyToAccount(
  (process.env.PLATFORM_PRIVATE_KEY ||
    "0x0000000000000000000000000000000000000000000000000000000000000000") as `0x${string}`,
);

export const walletClient = createWalletClient({
  chain: qbft,
  transport: http(process.env.RPC_URL),
  account: platformAccount,
});
