/**
 * Chainspec Generator for Besu QBFT
 * Creates chainspec configuration for Besu nodes with QBFT consensus
 *
 * Besu uses chainspec.json format for QBFT configuration
 * This ensures all nodes run with identical QBFT settings
 */

import { generateGenesisConfig } from "./genesis-generator";
import { NETWORK_NODES, getValidators } from "./network-config";
import { writeGenesisFile, getConfigPath } from "../utils/file-utils";
import { logger } from "../utils/logger";

/**
 * Chainspec configuration interface for QBFT
 */
interface QbftChainspec {
  name: string;
  chainId: number;
  protocol: {
    ibft2: {
      blockRewardWei: string;
      beneficiaryMode: string;
      ceil2Nby3Block: number;
      chainId: number;
      epochLength: number;
      fixedDifficulty: number;
      miningBeneficiary: string;
      requestTimeout: number;
      validatorContractAddress?: string;
    };
  };
  genesis: {
    nonce: string;
    timestamp: string;
    difficulty: string;
    gasLimit: string;
    extraData: string;
    mixHash: string;
    coinbase: string;
  };
  params: {
    chainId: number;
    accountStartNonce: string;
    gasLimitBoundDivisor: string;
    homesteadBlock: number;
    daoForkBlock?: number;
    daoForkSupport: boolean;
    eip150Block: number;
    eip150Hash: string;
    eip155Block: number;
    eip158Block: number;
    byzantiumBlock: number;
    constantinopleBlock: number;
    petersburgBlock: number;
    istanbulBlock: number;
    muirGlacierBlock: number;
    berlinBlock: number;
    londonBlock: number;
    maximumExtraDataSize: string;
  };
  accounts: Record<string, { balance: string; nonce?: string }>;
}

/**
 * Generate Besu QBFT chainspec
 */
export function generateChainspec(genesisInput?: any): QbftChainspec {
  const genesis = genesisInput ?? generateGenesisConfig();
  const validators = getValidators();
  const validatorList = validators.map((v) => v.address.toLowerCase());

  // Build accounts object from genesis allocations
  const accounts: Record<string, { balance: string; nonce?: string }> = {};
  for (const [address, alloc] of Object.entries(genesis.alloc)) {
    const addressLower = address.toLowerCase();
    accounts[addressLower] = {
      balance: (alloc as { balance: string }).balance,
      nonce: "0x0",
    };
  }

  /**
   * Besu QBFT Chainspec
   * QBFT (previously IBFT2 in Besu) Byzantine Fault Tolerant consensus
   */
  const chainspec: QbftChainspec = {
    name: "benchy-qbft",
    chainId: 31337,

    // QBFT consensus configuration (note: Besu calls it 'ibft2' but it's actually QBFT)
    protocol: {
      ibft2: {
        blockRewardWei: "0x0", // No block rewards in private network
        beneficiaryMode: "list", // Validators mode
        ceil2Nby3Block: 0, // QBFT from genesis
        chainId: 31337,
        epochLength: 30000, // Recalculate validators every 30k blocks
        fixedDifficulty: 1, // Fixed difficulty for PoA
        miningBeneficiary: "0x0000000000000000000000000000000000000000",
        requestTimeout: 10, // QBFT request timeout in seconds
      },
    },

    // Genesis block configuration
    genesis: {
      nonce: genesis.nonce,
      timestamp: genesis.timestamp,
      difficulty: genesis.difficulty,
      gasLimit: genesis.gasLimit,
      extraData: genesis.extradata, // Validator list in extraData
      mixHash: genesis.mixhash,
      coinbase: "0x0000000000000000000000000000000000000000",
    },

    // Protocol parameters
    params: {
      chainId: 31337,
      accountStartNonce: "0x0",
      gasLimitBoundDivisor: "0x400",
      homesteadBlock: 0,
      daoForkSupport: false,
      eip150Block: 0,
      eip150Hash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      eip155Block: 0,
      eip158Block: 0,
      byzantiumBlock: 0,
      constantinopleBlock: 0,
      petersburgBlock: 0,
      istanbulBlock: 0,
      muirGlacierBlock: 0,
      berlinBlock: 0,
      londonBlock: 0,
      maximumExtraDataSize: "0x20", // 32 bytes for QBFT
    },

    // Account allocations with balances
    accounts,
  };

  return chainspec;
}

/**
 * Get chainspec as JSON string
 */
export function getChainspecJSON(): string {
  const chainspec = generateChainspec();
  return JSON.stringify(chainspec, null, 2);
}

/**
 * Save chainspec.json to disk
 */
export function saveChainspec(): void {
  const chainspecPath = getConfigPath("chainspec.json");
  const chainspecJson = getChainspecJSON();
  writeGenesisFile(chainspecJson, chainspecPath);
  logger.success(`Chainspec written to ${chainspecPath}`);
}

/**
 * Log chainspec information
 */
export function logChainspecInfo(): void {
  logger.section("Chainspec Configuration (Besu QBFT)");
  const chainspec = generateChainspec();

  logger.info(`Name: ${chainspec.name}`);
  logger.info(`Chain ID: ${chainspec.chainId}`);

  logger.section("QBFT Consensus");
  logger.info(
    `Block Period: ${chainspec.protocol.ibft2.requestTimeout} seconds`,
  );
  logger.info(`Epoch Length: ${chainspec.protocol.ibft2.epochLength} blocks`);
  logger.info(
    `Request Timeout: ${chainspec.protocol.ibft2.requestTimeout} seconds`,
  );

  logger.section("Genesis Block");
  logger.info(`Timestamp: ${chainspec.genesis.timestamp}`);
  logger.info(`Gas Limit: ${chainspec.genesis.gasLimit}`);
  logger.info(`Difficulty: ${chainspec.genesis.difficulty}`);
  logger.info(
    `Extradata length: ${chainspec.genesis.extraData.length} characters`,
  );

  logger.section("Accounts");
  const accountCount = Object.keys(chainspec.accounts).length;
  const totalBalance = Object.values(chainspec.accounts).reduce((sum, acc) => {
    return sum + BigInt(acc.balance);
  }, BigInt(0));

  logger.info(`Total accounts: ${accountCount}`);
  logger.info(`Total balance: ${totalBalance.toString()} wei`);
  logger.info(
    `Per account: ${chainspec.accounts[Object.keys(chainspec.accounts)[0]]?.balance}`,
  );
}
