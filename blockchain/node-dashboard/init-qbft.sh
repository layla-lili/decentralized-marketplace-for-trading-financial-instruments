#!/bin/bash

# QBFT Network Initialization
# Step 1: Start nodes to extract enode addresses
# Step 2: Create static-nodes.json
# Step 3: Restart with peer mesh

set -e

CONFIG_DIR="./config"

echo "🚀 Initializing QBFT Network..."
echo ""
echo "Step 1: Starting nodes to extract enode addresses..."
docker-compose up -d
sleep 10

echo "Step 2: Extracting enode addresses..."
echo ""

# Function to get enode URL from running node
get_node_info() {
  local container=$1
  local rpc_port=$2
  local attempts=0
  
  while [ $attempts -lt 20 ]; do
    if docker exec $container curl -s http://localhost:$rpc_port -X POST \
      -H "Content-Type: application/json" \
      -d '{"jsonrpc":"2.0","method":"admin_nodeInfo","params":[],"id":1}' 2>/dev/null | grep -q "enode"; then
      
      docker exec $container curl -s http://localhost:$rpc_port -X POST \
        -H "Content-Type: application/json" \
        -d '{"jsonrpc":"2.0","method":"admin_nodeInfo","params":[],"id":1}' 2>/dev/null | \
        grep -o '"enode":"[^"]*"' | head -1 | cut -d'"' -f4
      return 0
    fi
    attempts=$((attempts + 1))
    sleep 1
  done
  return 1
}

# Get enode addresses
echo "Querying node info from containers..."
ALICE_ENODE=$(get_node_info "benchy-alice" "8545") && echo "✓ Alice: $ALICE_ENODE" || echo "✗ Alice: FAILED"
BOB_ENODE=$(get_node_info "benchy-bob" "8545") && echo "✓ Bob: $BOB_ENODE" || echo "✗ Bob: FAILED"
CASSANDRA_ENODE=$(get_node_info "benchy-cassandra" "8545") && echo "✓ Cassandra: $CASSANDRA_ENODE" || echo "✗ Cassandra: FAILED"
DRISS_ENODE=$(get_node_info "benchy-driss" "8545") && echo "✓ Driss: $DRISS_ENODE" || echo "✗ Driss: FAILED"
ELENA_ENODE=$(get_node_info "benchy-elena" "8545") && echo "✓ Elena: $ELENA_ENODE" || echo "✗ Elena: FAILED"

echo ""
echo "Step 3: Creating static-nodes.json..."

# Generate static-nodes.json with container names as hostnames
cat > "$CONFIG_DIR/static-nodes.json" << EOF
[
  "$ALICE_ENODE",
  "$BOB_ENODE",
  "$CASSANDRA_ENODE",
  "$DRISS_ENODE",
  "$ELENA_ENODE"
]
EOF

echo "✓ static-nodes.json created"
echo ""
cat "$CONFIG_DIR/static-nodes.json" | jq '.' || cat "$CONFIG_DIR/static-nodes.json"

echo ""
echo "Step 4: Restarting network with peer mesh configured..."
docker-compose down
sleep 2
docker-compose up -d

echo ""
echo "✓ Network initialization complete!"
echo ""
echo "Monitor status with:"
echo "  docker-compose ps"
echo "  docker-compose logs -f"
