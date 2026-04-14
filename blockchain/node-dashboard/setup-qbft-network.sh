#!/bin/bash

# Setup script for QBFT private network
# Generates validator keys and static-nodes.json

set -e

CONFIG_DIR="./config"
mkdir -p "$CONFIG_DIR"/{alice,bob,cassandra,driss}

echo "🔑 Generating validator keys using OpenSSL (32 bytes hex)..."

# Generate random keys for each validator
for node in alice bob cassandra; do
  openssl rand -hex 32 > "$CONFIG_DIR/$node/key"
  chmod 600 "$CONFIG_DIR/$node/key"
  echo "✓ Generated key for $node"
done

# Also generate a key for Driss (non-validator but participates in consensus)
openssl rand -hex 32 > "$CONFIG_DIR/driss/key"
chmod 600 "$CONFIG_DIR/driss/key"
echo "✓ Generated key for driss"

echo ""
echo "Starting nodes temporarily to extract enode addresses..."
echo "This will take about 30 seconds..."
echo ""

# Start nodes in background
docker-compose up -d 2>&1 | grep -v "already in use" || true

# Wait for nodes to start and generate their enode addresses
sleep 15

echo ""
echo "Extracting enode addresses from nodes..."
echo ""

# Function to get enode from a node
get_enode() {
  local node=$1
  local port=$2
  
  echo -n "Waiting for $node... "
  for i in {1..30}; do
    if curl -s "http://localhost:$port" -X POST \
      -H "Content-Type: application/json" \
      -d '{"jsonrpc":"2.0","method":"admin_nodeInfo","params":[],"id":1}' 2>/dev/null | grep -q "enode"; then
      
      local enode=$(curl -s "http://localhost:$port" -X POST \
        -H "Content-Type: application/json" \
        -d '{"jsonrpc":"2.0","method":"admin_nodeInfo","params":[],"id":1}' | \
        grep -o '"enode":"[^"]*"' | cut -d'"' -f4)
      
      if [ -n "$enode" ]; then
        echo "✓"
        echo "$enode"
        return 0
      fi
    fi
    sleep 1
  done
  
  echo "❌ FAILED"
  return 1
}

# Get enodes from nodes (internal container IPs since they're on the same network)
ALICE_ENODE=$(get_enode "alice" "8545" || echo "enode://FAILED")
BOB_ENODE=$(get_enode "bob" "8545" || echo "enode://FAILED")
CASSANDRA_ENODE=$(get_enode "cassandra" "8545" || echo "enode://FAILED")
DRISS_ENODE=$(get_enode "driss" "8545" || echo "enode://FAILED")
ELENA_ENODE=$(get_enode "elena" "8005" || echo "enode://FAILED")

echo ""
echo "Creating static-nodes.json..."

# Create static-nodes.json with internal container hostnames
cat > "$CONFIG_DIR/static-nodes.json" << 'EOF'
[
  "enode://PLACEHOLDER_ALICE@benchy-alice:30303",
  "enode://PLACEHOLDER_BOB@benchy-bob:30303",
  "enode://PLACEHOLDER_CASSANDRA@benchy-cassandra:30303",
  "enode://PLACEHOLDER_DRISS@benchy-driss:30303",
  "enode://PLACEHOLDER_ELENA@benchy-elena:30303"
]
EOF

# Extract public keys from node info and update static-nodes.json
# For now, we'll use the enode URLs returned from admin_nodeInfo

if [ "$ALICE_ENODE" != "enode://FAILED" ]; then
  # Update with actual enode, replacing localhost with container name
  ALICE_KEY=$(echo "$ALICE_ENODE" | grep -o "enode://[^@]*" | cut -d'/' -f3)
  sed -i.bak "s|PLACEHOLDER_ALICE|$ALICE_KEY|g" "$CONFIG_DIR/static-nodes.json"
fi

if [ "$BOB_ENODE" != "enode://FAILED" ]; then
  BOB_KEY=$(echo "$BOB_ENODE" | grep -o "enode://[^@]*" | cut -d'/' -f3)
  sed -i.bak "s|PLACEHOLDER_BOB|$BOB_KEY|g" "$CONFIG_DIR/static-nodes.json"
fi

if [ "$CASSANDRA_ENODE" != "enode://FAILED" ]; then
  CASSANDRA_KEY=$(echo "$CASSANDRA_ENODE" | grep -o "enode://[^@]*" | cut -d'/' -f3)
  sed -i.bak "s|PLACEHOLDER_CASSANDRA|$CASSANDRA_KEY|g" "$CONFIG_DIR/static-nodes.json"
fi

if [ "$DRISS_ENODE" != "enode://FAILED" ]; then
  DRISS_KEY=$(echo "$DRISS_ENODE" | grep -o "enode://[^@]*" | cut -d'/' -f3)
  sed -i.bak "s|PLACEHOLDER_DRISS|$DRISS_KEY|g" "$CONFIG_DIR/static-nodes.json"
fi

if [ "$ELENA_ENODE" != "enode://FAILED" ]; then
  ELENA_KEY=$(echo "$ELENA_ENODE" | grep -o "enode://[^@]*" | cut -d'/' -f3)
  sed -i.bak "s|PLACEHOLDER_ELENA|$ELENA_KEY|g" "$CONFIG_DIR/static-nodes.json"
fi

rm -f "$CONFIG_DIR/static-nodes.json.bak"

echo ""
echo "✓ static-nodes.json created:"
cat "$CONFIG_DIR/static-nodes.json"

echo ""
echo "Restarting network with proper peer configuration..."
docker-compose down
sleep 2
docker-compose up -d

echo ""
echo "✓ Setup complete! Network is starting..."
echo ""
echo "Check status with: docker-compose ps"
echo "View logs with: docker-compose logs -f"
