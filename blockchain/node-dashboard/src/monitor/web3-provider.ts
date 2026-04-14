/**
 * Web3 Provider - Handles ethers.js setup and RPC calls
 */

import { ethers } from "ethers";

const providers = new Map<string, any>();

export function getProvider(rpcUrl: string): any {
  if (!providers.has(rpcUrl)) {
    providers.set(rpcUrl, new ethers.JsonRpcProvider(rpcUrl));
  }
  return providers.get(rpcUrl)!;
}

export async function rpcCall(
  rpcUrl: string,
  method: string,
  params: any[] = [],
): Promise<any> {
  const provider = getProvider(rpcUrl);
  return provider.send(method, params);
}
