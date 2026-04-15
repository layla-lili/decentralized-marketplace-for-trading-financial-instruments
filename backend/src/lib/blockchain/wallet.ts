// // This is what wallet.ts WILL contain later:
// import { createWalletClient, http, PrivateKeyAccount } from 'viem';
// import { defineChain } from 'viem';
// import { privateKeyToAccount } from 'viem/accounts';

// export const account = privateKeyToAccount(
//   process.env.PLATFORM_PRIVATE_KEY as `0x${string}`
// );

// export const walletClient = createWalletClient({
//   account,
//   chain: 'qbft',
//   transport: http(process.env.RPC_URL),
// });

// // For signing and sending transactions later
// export async function sendTokenTransfer(to: string, amount: bigint) {
//   const hash = await walletClient.sendTransaction({
//     to,
//     value: amount,
//   });
//   return hash;
// }