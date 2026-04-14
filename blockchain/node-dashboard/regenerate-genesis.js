#!/usr/bin/env node
/**
 * Quick script to regenerate genesis.json with proper RLP encoding
 */

const fs = require("fs");
const path = require("path");

// RLP encoder
function encodeRlpList(items) {
  const buffers = items.map((item) => Buffer.from(item, "hex"));

  let encodedItems = [];

  for (const buf of buffers) {
    if (buf.length === 0) {
      encodedItems.push(Buffer.from([0x80]));
    } else if (buf.length === 1 && buf[0] < 128) {
      encodedItems.push(buf);
    } else if (buf.length < 56) {
      encodedItems.push(Buffer.concat([Buffer.from([0x80 + buf.length]), buf]));
    } else {
      const lenBuf = Buffer.from(buf.length.toString(16), "hex");
      encodedItems.push(
        Buffer.concat([Buffer.from([0xb7 + lenBuf.length]), lenBuf, buf]),
      );
    }
  }

  const payload = Buffer.concat(encodedItems);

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

// Network config
const NETWORK_CONFIG = {
  chainId: 31337,
  difficulty: "0x1",
  gasLimit: "0x1c9c380",
  timestamp: Math.floor(Date.now() / 1000),
  initialBalance: "0x2b5e3af16b1880000",
  qbft: {
    blockPeriodSeconds: 5,
    epochLength: 30000,
    requestTimeoutSeconds: 10,
    transitionBlock: 0,
  },
};

const NETWORK_NODES = [
  {
    name: "Alice",
    address: "0x19e7e376e7c213b7e7e7e46cc70a5dd086daff2a",
  },
  {
    name: "Bob",
    address: "0x1563915e194d8cfba1943570603f7606a3115508",
  },
  {
    name: "Cassandra",
    address: "0x5cbdd86a2fa8dc4bddd8a8f69dba48572eec07fb",
  },
  {
    name: "Driss",
    address: "0x7564105e977516c53be337314c7e53838967bdac",
  },
  {
    name: "Elena",
    address: "0xe1fae9b4fab2f5726677ecfa912d96b0b683e6a9",
  },
];

const VALIDATORS = NETWORK_NODES.slice(0, 4).map((n) => n.address);

// Create allocation
const alloc = {};
NETWORK_NODES.forEach((node) => {
  alloc[node.address.toLowerCase()] = {
    balance: NETWORK_CONFIG.initialBalance,
  };
});

// Create extradata with proper RLP encoding
const vanity = "0".repeat(64); // 32 bytes of zeros
const validatorAddresses = VALIDATORS.map((v) =>
  v.toLowerCase().replace("0x", ""),
);
const validatorListRlp = encodeRlpList(validatorAddresses);
const signature = "0".repeat(130); // 65 bytes of zeros
const extradata = `0x${vanity}${validatorListRlp}${signature}`;

// Create genesis config
const genesis = {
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

// Write to file
const genesisPath = path.join(__dirname, "config", "genesis.json");
fs.writeFileSync(genesisPath, JSON.stringify(genesis, null, 2), "utf-8");
console.log(`✓ Genesis file regenerated: ${genesisPath}`);
console.log(`  - Validators: ${VALIDATORS.length} (${VALIDATORS.join(", ")})`);
console.log(`  - RLP encoded extradata: ${extradata.slice(0, 50)}...`);
