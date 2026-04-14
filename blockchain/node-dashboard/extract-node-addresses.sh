#!/bin/bash

# Extract Besu public key addresses from private keys
# This uses Besu's internal tools to derive the public key from each private key

set -e

CONFIG_DIR="./config"

echo "Deriving public key addresses from private keys..."
echo ""

# Function to get Besu node address from private key file
get_node_address() {
  local key_file=$1
  local node_name=$2
  
  echo "Extracting address for $node_name..."
  
  # Use Besu operator tool to get the public key/address
  # For now, we'll use a different approach - start Besu with the key and query it
  
  # Actually, let's use a simpler method - deploy a temp Besu container
  docker run --rm \
    -v "$(pwd)/$key_file:/key:ro" \
    hyperledger/besu:latest \
    operator public-key --node-private-key-file=/key 2>/dev/null | \
    grep -o "[a-f0-9]*" | head -1
}

# This is complex, so instead let's:
# 1. Use the generated keys as-is
# 2. Let Besu derive its own addresses
# 3. Stop Besu after it initializes to get the address
# 4. Extract the enode address from nodekey file

# Better approach: spin up containers with the keys, let them generate addresses,
# then extract from besu state

echo "Starting temporary Besu container to extract node addresses..."

for node in alice bob cassandra driss; do
  echo ""
  echo "Processing $node..."
  
  # Start a temporary Besu container with the key
  docker run -d --rm \
    --name "temp-$node" \
    -v "$(pwd)/config/$node/key:/root/.besu/key:ro" \
    -v "$(pwd)/config/genesis.json:/etc/besu/genesis.json:ro" \
    hyperledger/besu:latest \
    --data-path=/root/.besu \
    --genesis-file=/etc/besu/genesis.json \
    --node-private-key-file=/root/.besu/key \
    --p2p-port=30303 \
    --logging=OFF > /dev/null 2>&1 || true
  
  sleep 2
  
  # Get the node address
  NODE_ADDR=$(docker exec "temp-$node" cat /root/.besu/nodekey 2>/dev/null | head -c 64 || echo "ERROR")
  
  echo "  Node $node key: ${NODE_ADDR:0:32}..."
  
  # Clean up
  docker stop "temp-$node" > /dev/null 2>&1 || true
done

echo ""
echo "Note: Besu automatically derives the public key from private keys."
echo "For QBFT to work, the genesis.json must list the validator addresses."
echo ""
echo "The validator addresses in genesis.json are:"
grep -E '"0x[a-f0-9]{40}"' config/genesis.json | head -4 || true
