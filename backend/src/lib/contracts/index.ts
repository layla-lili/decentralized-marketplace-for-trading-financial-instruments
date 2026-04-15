import { publicClient, walletClient } from "../blockchain/provider";
import { getContract } from "viem";
import { TRG_ABI, CLV_ABI, ROO_ABI, GOV_ABI, VAULT_ABI } from "./abis/index";

export const contracts = {
  TRG: getContract({
    address: process.env.TRG_ADDRESS as `0x${string}`,
    abi: TRG_ABI,
    client: { public: publicClient, wallet: walletClient },
  }),
  CLV: getContract({
    address: process.env.CLV_ADDRESS as `0x${string}`,
    abi: CLV_ABI,
    client: { public: publicClient, wallet: walletClient },
  }),
  ROO: getContract({
    address: process.env.ROO_ADDRESS as `0x${string}`,
    abi: ROO_ABI,
    client: { public: publicClient, wallet: walletClient },
  }),
  GOV: getContract({
    address: process.env.GOV_ADDRESS as `0x${string}`,
    abi: GOV_ABI,
    client: { public: publicClient, wallet: walletClient },
  }),
  VAULT: getContract({
    address: process.env.VAULT_ADDRESS as `0x${string}`,
    abi: VAULT_ABI,
    client: { public: publicClient, wallet: walletClient },
  }),
};

export async function getBalance(token: string, userAddress: string) {
  const contract = contracts[token as keyof typeof contracts];
  if (!contract) throw new Error(`Unknown token: ${token}`);

  return await contract.read.balanceOf([userAddress]);
}

export async function getDecimals(token: string) {
  const contract = contracts[token as keyof typeof contracts];
  if (!contract) throw new Error(`Unknown token: ${token}`);

  return await contract.read.decimals();
}
