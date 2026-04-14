#!/bin/bash
set -e

echo "🔄 Restarting QBFT Network..."
docker-compose down -v

echo "⏳ Waiting 5 seconds..."
sleep 5

echo "🚀 Starting containers..."
docker-compose up -d

echo "⏳ Waiting 90 seconds for nodes to initialize..."
for i in {1..30}; do
  echo -n "."
  sleep 3
done
echo ""

echo "✓ Network started. Checking node status..."
echo ""
echo "📊 Container Status:"
docker-compose ps

echo ""
echo "🔍 Testing RPC Endpoints:"
for port in 8001 8002 8003 8004 8005; do
  echo -n "Port $port: "
  if curl -s -X POST http://localhost:$port \
    -H "Content-Type: application/json" \
    -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' | grep -q '0x7a69'; then
    echo "✅ Online"
  else
    echo "⏳ Initializing..."
  fi
done

echo ""
echo "✓ Ready to run: benchy infos"
