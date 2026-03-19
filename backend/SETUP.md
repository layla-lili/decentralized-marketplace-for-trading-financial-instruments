# Backend Initialization Guide

Complete step-by-step instructions for setting up and running the Financial Instruments Platform backend.

## Prerequisites

- Node.js 18+ installed
- Docker and Docker Compose installed
- Backend folder cloned from repository
- Contracts already deployed (or `.env` ready for new deployment)

## Setup Steps

### Step 1: Install Node Dependencies (5 minutes)

```bash
cd backend
npm install
```

This installs:
- Express.js (web framework)
- Prisma (database ORM)
- Viem (blockchain client)
- TypeScript compiler
- Development tools (tsx, nodemon, eslint)

### Step 2: Start PostgreSQL Database (2 minutes)

```bash
docker-compose up -d
```

Verify services are running:
```bash
docker-compose ps
```

You should see:
```
NAME               STATUS
postgres           Up (healthy)
pgAdmin            Up
```

Access pgAdmin at `http://localhost:5050`
- Email: admin@example.com
- Password: admin

### Step 3: Configure Environment Variables (3 minutes)

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` and update:

**Database** (should be pre-filled):
```env
DATABASE_URL=postgresql://fiuser:fipassword@localhost:5432/financial_instruments
```

**Blockchain URLs** (update if using different RPC):
```env
RPC_URL=http://localhost:8545        # Local Clique network
CHAIN_ID=31337
```

**Contract Addresses** (fill after deployment):
```env
TRG_ADDRESS=0x...        # From Deploy.s.sol output
CLV_ADDRESS=0x...
ROO_ADDRESS=0x...
GOV_ADDRESS=0x...
VAULT_ADDRESS=0x...
```

**Platform Operator** (use node-dashboard admin key):
```env
PLATFORM_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476cadccddbc13461a93e12c9f
```

### Step 4: Deploy Smart Contracts (10 minutes)

If contracts not yet deployed, deploy them now:

```bash
# Navigate to contracts folder
cd ../contracts

# Start local Clique network (if not already running)
cd ../node-dashboard
benchy launch-network
# Wait for 3 validators to produce blocks

# Back to contracts folder
cd ../contracts

# Deploy contracts
forge script script/Deploy.s.sol \
  --rpc-url http://localhost:8545 \
  --broadcast \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb476cadccddbc13461a93e12c9f

# Output will show deployed addresses:
# TRG deployed at: 0x5fbdb2315678afccb333f8a9c9...
# CLV deployed at: 0x e7f1725e7734ce288f8367e1bb...
# etc.
```

Copy these addresses to backend `.env`.

### Step 5: Initialize Database Schema (3 minutes)

Generate Prisma client:
```bash
cd ../backend
npm run prisma:generate
```

Create database tables:
```bash
npm run prisma:migrate
```

When prompted:
```
? Enter a name for the new migration: › init_schema
```

This creates:
- assets
- users
- platform_balances
- orders
- trades

### Step 6: Seed Initial Data (1 minute)

Populate database with assets and demo users:

```bash
npm run prisma:seed
```

This creates:
- **Assets**: TRG, CLV, ROO, GOV
- **Demo Users**: Aya Merchant, Beatriz Operaciones
- **Initial Balances**: As per Populate.s.sol spec

### Step 7: Start Backend Server (1 minute)

Development mode with hot reload:
```bash
npm run dev
```

Or production build:
```bash
npm run build
npm start
```

Expected startup output:
```
[2024-01-15T10:30:15.123Z] [INFO] Server running on port 3001 {
  environment: 'development',
  rpcUrl: 'http://localhost:8545',
  databaseUrl: '***'
}
```

### Step 8: Verify Backend is Working (2 minutes)

#### Test health endpoint:
```bash
curl http://localhost:3001/health
# Response: {"status":"ok","timestamp":"2024-01-15T10:30:20.000Z"}
```

#### Test API version:
```bash
curl http://localhost:3001/api/version
# Response: {"version":"0.1.0","environment":"development"}
```

#### List assets:
```bash
curl http://localhost:3001/api/portfolio/assets/list
# Response: {"assets":[...], "count":4}
```

#### Get demo user portfolio:
```bash
curl http://localhost:3001/api/portfolio/0xaya/summary
# Response: portfolio data with TRG and CLV balances
```

## Verification Checklist

- [ ] PostgreSQL running and healthy (`docker-compose ps`)
- [ ] Database tables created (`npm run prisma:migrate`)
- [ ] Assets in database (`curl .../assets/list` returns 4 assets)
- [ ] Demo users created (`curl .../0xaya/summary` returns balances)
- [ ] Server running on port 3001
- [ ] Health endpoint responds
- [ ] Contract addresses in `.env`

## Common Issues

### Issue: PostgreSQL connection refused
**Solution:**
```bash
# Check if postgres is running
docker-compose ps

# If not running
docker-compose up -d

# View logs
docker-compose logs postgres
```

### Issue: "Cannot find module '@prisma/client'"
**Solution:**
```bash
npm run prisma:generate
npm install
```

### Issue: "Missing PrismaClient"
**Solution:**
```bash
npm install @prisma/client
npm run prisma:generate
```

### Issue: Contracts not deployed
**Solution:**
Check that:
1. Clique network is running: `benchy launch-network`
2. Wait for 3 validators to produce blocks
3. RPC_URL in `.env` is correct: `http://localhost:8545`
4. Run Deploy.s.sol script
5. Copy addresses to `.env`

### Issue: "You have uncommitted migrations"
**Solution:**
```bash
# View pending migrations
npm run prisma:migrate

# Or reset (development only)
npm run prisma:reset
```

## Next Steps

### 1. Test Order Matching
```bash
# Register users
curl -X POST http://localhost:3001/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"address":"0xuser1","legalName":"User One"}'

# Create BUY order
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userAddress":"0xaya",
    "assetId":"clv_asset_id",
    "type":"BUY",
    "quantity":"5000000000000000000",
    "price":"100000000000000000000"
  }'
```

### 2. Monitor Deposits
```bash
curl -X POST http://localhost:3001/api/deposits/monitor \
  -H "Content-Type: application/json" \
  -d '{
    "userAddress":"0xaya",
    "tokenAddress":"0xtrg_address",
    "amount":"200000000000000000000"
  }'
```

### 3. View Database Interactively
```bash
npm run prisma:studio
```

Opens at `http://localhost:5555` - browse all data live.

## Database Backup & Reset

### Backup current database
```bash
# PostgreSQL dump
docker-compose exec postgres pg_dump -U fiuser financial_instruments > backup.sql
```

### Reset to fresh state (development only)
```bash
npm run prisma:reset
```

Prompts:
```
? Do you want to continue? › (y/N) y
```

This:
1. Drops all tables
2. Re-creates schema
3. Re-runs migrations
4. Re-seeds data

## Production Deployment

For production:

1. **Update `.env`:**
   ```env
   NODE_ENV=production
   DATABASE_URL=postgresql://user:password@prod-db-host:5432/fi_production
   RPC_URL=https://mainnet-rpc.example.com
   ```

2. **Build:**
   ```bash
   npm run build
   ```

3. **Run migrations:**
   ```bash
   npx prisma migrate deploy
   ```

4. **Start:**
   ```bash
   npm start
   ```

5. **Monitor:**
   - Check logs
   - Set up error tracking (Sentry, etc.)
   - Monitor database connections

## Architecture Summary

```
User Request
    ↓
Express Routes (users/, orders/, portfolio/, transfers/)
    ↓
Service Layer (blockchain.service, order-matching.service)
    ↓
Prisma ORM
    ↓
PostgreSQL Database
    ↓
Viem → Blockchain (read balances, execute withdrawals)
```

## Support

For issues:
1. Check logs: `npm run dev` shows real-time logs
2. View database: `npm run prisma:studio`
3. Check contract deployment: verify addresses in Deploy.s.sol output
4. Verify RPC connection: `curl RPC_URL -X POST -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[]}'`
