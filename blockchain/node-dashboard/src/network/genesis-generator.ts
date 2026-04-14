/**
 * Genesis.json Generator
 * Creates genesis configuration for private Ethereum network with QBFT consensus
 */

import { logger } from "../utils/logger";
import { NETWORK_CONFIG, NETWORK_NODES, getValidators } from "./network-config";

interface AllocationEntry {
  balance: string;
}

interface QbftConfig {
  blockPeriodSeconds: number;
  epochLength: number;
  requestTimeoutSeconds: number;
  transitionBlock: number;
}

interface GenesisConfig {
  config: {
    chainId: number;
    homesteadBlock: number;
    eip150Block: number;
    eip155Block: number;
    eip158Block: number;
    byzantiumBlock: number;
    constantinopleBlock: number;
    petersburgBlock: number;
    istanbulBlock: number;
    berlinBlock: number;
    londonBlock: number;
    qbft: QbftConfig;
  };
  difficulty: string;
  gasLimit: string;
  timestamp: string;
  alloc: Record<string, AllocationEntry>;
  extradata: string;
  nonce: string;
  mixhash: string;
}

/**
 * Simple RLP encoder for list of byte strings
 * @param items Array of hex strings (without 0x prefix)
 * @returns RLP-encoded as hex string (without 0x prefix)
 */
function encodeRlpList(items: string[]): string {
  // Convert hex strings to buffers
  const buffers = items.map((item) => Buffer.from(item, "hex"));

  // Calculate total length
  let totalLength = 0;
  const encodedItems: Buffer[] = [];

  for (const buf of buffers) {
    if (buf.length === 0) {
      encodedItems.push(Buffer.from([0x80])); // Empty string encoding
    } else if (buf.length === 1 && buf[0] < 128) {
      encodedItems.push(buf); // Single byte < 128 is encoded as itself
    } else if (buf.length < 56) {
      // String of length < 56 bytes: 0x80 + length + data
      encodedItems.push(Buffer.concat([Buffer.from([0x80 + buf.length]), buf]));
    } else {
      // String of length >= 56 bytes: 0xb7 + length-of-length + length + data
      const lenBuf = Buffer.from(buf.length.toString(16), "hex");
      encodedItems.push(
        Buffer.concat([Buffer.from([0xb7 + lenBuf.length]), lenBuf, buf]),
      );
    }
  }

  // Concatenate all encoded items
  const payload = Buffer.concat(encodedItems);

  // Encode the list
  if (payload.length < 56) {
    return Buffer.concat([
      Buffer.from([0xc0 + payload.length]),
      payload,
    ]).toString("hex");
  } else {
    const lenBuf = Buffer.from(payload.length.toString(16), "hex");
    return Buffer.concat([
      Buffer.from([0xf7 + lenBuf.length]),
      lenBuf,
      payload,
    ]).toString("hex");
  }
}

/**
 * Generate genesis.json configuration for QBFT consensus
 *
 * @returns Genesis configuration object
 */
export function generateGenesisConfig(): GenesisConfig {
  // Get validator addresses for QBFT initial validators
  const validators = getValidators();
  const validatorAddresses = validators.map((v) =>
    v.address.toLowerCase().replace("0x", ""),
  ); // Lowercase, no 0x

  // Create allocation entries for all nodes
  const alloc: Record<string, AllocationEntry> = {};
  for (const node of NETWORK_NODES) {
    alloc[node.address.toLowerCase()] = {
      balance: NETWORK_CONFIG.initialBalance,
    };
  }

  // Create extradata for QBFT with proper RLP encoding
  // Format: 0x + 32 zero bytes + RLP(validator_list) + 65 zero bytes
  const vanity = "0".repeat(64); // 32 bytes of zeros
  const validatorListRlp = encodeRlpList(validatorAddresses);
  const signature = "0".repeat(130); // 65 bytes of zeros
  const extradata = `0x${vanity}${validatorListRlp}${signature}`;

  const genesis: GenesisConfig = {
    config: {
      chainId: NETWORK_CONFIG.chainId,
      homesteadBlock: 0,
      eip150Block: 0,
      eip155Block: 0,
      eip158Block: 0,
      byzantiumBlock: 0,
      constantinopleBlock: 0,
      petersburgBlock: 0,
      istanbulBlock: 0,
      berlinBlock: 0,
      londonBlock: 0,
      qbft: {
        blockPeriodSeconds: NETWORK_CONFIG.qbft.blockPeriodSeconds,
        epochLength: NETWORK_CONFIG.qbft.epochLength,
        requestTimeoutSeconds: NETWORK_CONFIG.qbft.requestTimeoutSeconds,
        transitionBlock: NETWORK_CONFIG.qbft.transitionBlock,
      },
    },
    difficulty: NETWORK_CONFIG.difficulty,
    gasLimit: NETWORK_CONFIG.gasLimit,
    timestamp: `0x${NETWORK_CONFIG.timestamp.toString(16)}`,
    alloc,
    extradata,
    nonce: "0x0",
    mixhash: "0x" + "0".repeat(64),
  };

  return genesis;
}

/**
 * Log genesis configuration for debugging
 */
export function logGenesisInfo(): void {
  logger.section("Genesis Configuration");
  logger.info(`Chain ID: ${NETWORK_CONFIG.chainId}`);
  logger.info(`Network ID: ${NETWORK_CONFIG.networkId}`);
  logger.info(`Consensus: QBFT`);
  logger.info(
    `Block period: ${NETWORK_CONFIG.qbft.blockPeriodSeconds} seconds`,
  );
  logger.info(`Epoch length: ${NETWORK_CONFIG.qbft.epochLength} blocks`);
  logger.info(
    `Gas limit: ${NETWORK_CONFIG.gasLimit} (${parseInt(NETWORK_CONFIG.gasLimit, 16) / 1000000} million)`,
  );
  logger.info(`Initial balance per account: ${NETWORK_CONFIG.initialBalance}`);

  logger.section("Validator Nodes");
  const validators = getValidators();
  validators.forEach((validator) => {
    logger.info(`  • ${validator.name} (${validator.client})`);
  });

  logger.section("All Nodes");
  NETWORK_NODES.forEach((node) => {
    const type = node.isValidator ? "Validator" : "Non-validator";
    logger.info(`  • ${node.name.padEnd(10)} (${type}, RPC: ${node.rpcPort})`);
  });
}

/**
 * Validate genesis configuration
 * Checks for common misconfiguration issues
 */
export function validateGenesisConfig(): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check we have at least 1 validator
  const validators = getValidators();
  if (validators.length === 0) {
    errors.push("No validator nodes configured");
  }

  // Check all addresses are unique
  const addresses = new Set();
  NETWORK_NODES.forEach((node) => {
    if (addresses.has(node.address)) {
      errors.push(`Duplicate address: ${node.address}`);
    }
    addresses.add(node.address);
  });

  // Check all RPC ports are unique
  const ports = new Set();
  NETWORK_NODES.forEach((node) => {
    if (ports.has(node.rpcPort)) {
      errors.push(`Duplicate RPC port: ${node.rpcPort}`);
    }
    ports.add(node.rpcPort);
  });

  // Check all P2P ports are unique
  const p2pPorts = new Set();
  NETWORK_NODES.forEach((node) => {
    if (p2pPorts.has(node.p2pPort)) {
      errors.push(`Duplicate P2P port: ${node.p2pPort}`);
    }
    p2pPorts.add(node.p2pPort);
  });

  // Check QBFT config
  if (NETWORK_CONFIG.qbft.blockPeriodSeconds <= 0) {
    errors.push("QBFT block period must be > 0");
  }
  if (NETWORK_CONFIG.qbft.epochLength <= 0) {
    errors.push("QBFT epoch must be > 0");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get genesis configuration as JSON string
 */
export function getGenesisJSON(): string {
  const genesis = generateGenesisConfig();
  return JSON.stringify(genesis, null, 2);
}
