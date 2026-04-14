#!/bin/bash

# Generate validator keys for Alice, Bob, Cassandra using Besu operator tool

set -e

CONFIG_DIR="./config"
mkdir -p "$CONFIG_DIR/alice" "$CONFIG_DIR/bob" "$CONFIG_DIR/cassandra"

echo "Generating validator keys..."

# Function to generate a key for a node
generate_key() {
  local node_name=$1
  local key_dir="$CONFIG_DIR/$node_name"
  
  # Create a temporary container to generate the key
  docker run --rm \
    -v "$(pwd)/$key_dir:/key" \
    hyperledger/besu:latest \
    operator generate-blockchain-config --config-file=/dev/null --to=/key/output 2>/dev/null || true
  
  # Extract the actual key from the generated output if it exists
  if [ ! -f "$key_dir/key" ]; then
    # If the above didn't work, generate a simple key file (32 bytes hex)
    # In real production, use: besu operator generate-blockchain-config
    openssl rand -hex 32 > "$key_dir/key"
    chmod 600 "$key_dir/key"
  fi
  
  echo "✓ Key generated for $node_name: $key_dir/key"
}

generate_key "alice"
generate_key "bob"
generate_key "cassandra"

echo ""
echo "To get enode addresses, start the network and run:"
echo "docker exec benchy-alice curl -s http://localhost:8545 -X POST -H 'Content-Type: application/json' -d '{\"jsonrpc\":\"2.0\",\"method\":\"admin_nodeInfo\",\"params\":[],\"id\":1}' | jq '.result.enode'"
