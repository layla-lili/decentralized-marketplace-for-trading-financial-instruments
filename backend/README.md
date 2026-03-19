# Backend - Financial Instruments Platform

Express.js server for the International Settlement Platform's backend, handling order matching, user management, and blockchain integration.

## Architecture

```
src/
├── index.ts                    # Express app entry point
├── db.ts                       # Prisma client singleton
├── lib/
│   ├── logger.ts              # Logging utility
│   └── viem.ts                # Web3 client configuration
├── services/
│   ├── blockchain.service.ts  # Blockchain interactions (balance, withdrawal)
│   └── order-matching.service.ts  # Order matching logic with reserved balances
└── routes/
    ├── users.ts               # User registration & profile management
    ├── orders.ts              # Order creation, listing, cancellation
    ├── portfolio.ts           # Balance queries, asset listings
    └── transfers.ts           # Deposit monitoring, withdrawal requests
```

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start PostgreSQL
```bash
docker-compose up -d
```

Verify postgres is ready:
```bash
docker-compose ps
```

Access pgAdmin at `http://localhost:5050` (admin@example.com / admin)

### 3. Initialize Database
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations (creates all tables)
npm run prisma:migrate

# Optional: Seed database with assets
npm run prisma:seed
```

### 4. Deploy Contracts (in contracts/ folder)
```bash
cd ../contracts
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```

Copy contract addresses to backend/.env

### 5. Start Server
```bash
# Development (with hot reload)
npm run dev

# Production
npm run build
npm start
```

Server will start on `http://localhost:3001`

## API Endpoints

### Users
- `POST /api/users/register` - Register new user
- `GET /api/users/:address` - Get user profile
- `GET /api/users/:address/balances` - Get user balances
- `POST /api/users/:address/update-profile` - Update profile

### Orders
- `POST /api/orders` - Create BUY/SELL order
- `GET /api/orders/:assetId` - List orders for asset
- `GET /api/orders/:assetId/book` - Get order book
- `GET /api/orders/user/:userAddress` - Get user's orders
- `POST /api/orders/:orderId/cancel` - Cancel order

### Portfolio
- `GET /api/portfolio/:userAddress` - Full portfolio with balances & orders
- `GET /api/portfolio/:userAddress/summary` - Quick portfolio summary
- `GET /api/portfolio/assets/list` - List all available assets

### Deposits & Withdrawals
- `POST /api/deposits/monitor` - Monitor vault deposit
- `POST /api/withdrawals/request` - Request withdrawal
- `GET /api/withdrawals/estimate` - Estimate withdrawal gas cost

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://fiuser:fipassword@localhost:5432/financial_instruments` |
| `RPC_URL` | Ethereum RPC endpoint | `http://localhost:8545` |
| `CHAIN_ID` | Network chain ID | `31337` |
| `TRG_ADDRESS` | TRG token contract address | `0x5fbdb...` |
| `VAULT_ADDRESS` | Vault contract address | `0x7a9d7...` |
| `PLATFORM_PRIVATE_KEY` | Platform operator private key | `0xac0974...` |
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` or `production` |

## Key Features

### ✅ Reserved Balance Tracking
Prevents over-withdrawal by tracking `reserved` balance alongside available balance:
- When order created → balance reserved
- When order filled → reserved released + balance transferred
- When order cancelled → reserved released

### ✅ Order Matching
- BUY orders matched against best SELL prices
- SELL orders matched against best BUY prices
- Partial fill support
- Automatic trade settlement

### ✅ Blockchain Integration
- Real-time vault deposit monitoring
- Atomic withdrawal execution via platform operator
- Contract address validation

### ✅ Logging
Environment-based log levels (DEBUG, INFO, WARN, ERROR)

## Database Schema

### Key Models

**Asset**
```prisma
symbol, name, type (STABLECOIN/SHARE/BOND), contractAddress, decimals, priceHistory
```

**User**
```prisma
address (unique), legalName, passportPhoto, balances[], orders[]
```

**PlatformBalance**
```prisma
userId, assetId, balance, reserved
// Critical: reserved prevents over-withdrawal
```

**Order**
```prisma
userId, assetId, type (BUY/SELL), quantity, price, status (PENDING/PARTIALLY_FILLED/FILLED/CANCELLED)
```

**Trade**
```prisma
assetId, buyOrderId, sellOrderId, quantity, price, timestamp
```

## Development

### Watch Mode
```bash
npm run dev
```

### Generate Prisma Client
```bash
npm run prisma:generate
```

### View Database
```bash
npm run prisma:studio
```

Opens interactive database browser at `http://localhost:5555`

### Reset Database (development only)
```bash
npm run prisma:reset
```

## Testing

Manually test endpoints:
```bash
# Register user
curl -X POST http://localhost:3001/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"address":"0x123...","legalName":"Aya Merchant"}'

# Get portfolio
curl http://localhost:3001/api/portfolio/0x123.../summary

# Create order
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userAddress":"0x123...","assetId":"clv","type":"BUY","quantity":"10","price":"100"}'
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use production PostgreSQL instance
3. Set real RPC URL
4. Configure PLATFORM_PRIVATE_KEY with funded account
5. Run migrations: `npm run prisma:migrate deploy`
6. Build: `npm run build`
7. Start: `npm start`

## Troubleshooting

### PostgreSQL Connection Failed
```bash
# Check if postgres is running
docker-compose ps

# View logs
docker-compose logs postgres

# Restart
docker-compose restart postgres
```

### Contract Address Invalid
Ensure contracts deployed and addresses copied to `.env`:
```bash
cd ../contracts
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast -vv
```

### Missing Prisma Client
```bash
npm run prisma:generate
```

## License

MIT

```bash
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FINANCIAL INSTRUMENTS PLATFORM                     │
│                                DATABASE SCHEMA                               │
└─────────────────────────────────────────────────────────────────────────────┘


┌──────────────────────────────────┐
│          ASSET                   │
├──────────────────────────────────┤
│ PK  id (cuid)                    │
│     name (String)                │
│ UK  symbol (String)              │  ┌──────────────────────────────────┐
│     type (AssetType)             │  │      ENUMS                       │
│ UK  contractAddress (String)     │  ├──────────────────────────────────┤
│     decimals (Int) = 18          │  │  AssetType:                      │
│     priceHistory (Json) = []     │  │    - STABLECOIN                  │
│     createdAt (DateTime)         │  │    - SHARE                       │
└──────────────────────────────────┘  │    - BOND                        │
         │                            │                                  │
         │ 1                          │  OrderType:                      │
         │                            │    - BUY                         │
         │                            │    - SELL                        │
         ├──────────────┐             │                                  │
         │              │             │  OrderStatus:                    │
         │ *            │ *           │    - PENDING                     │
         ▼              ▼             │    - PARTIALLY_FILLED            │
┌─────────────────┐  ┌────────────┐  │    - FILLED                      │
│ PLATFORM_BALANCE│  │   ORDER    │  │    - CANCELLED                   │
├─────────────────┤  ├────────────┤  └──────────────────────────────────┘
│ PK id (cuid)    │  │ PK id      │
│ FK userId       │◄─┼─FK userId  │
│ FK assetId      │  │ FK assetId │◄────────────────┐
│    balance      │  │    type    │                 │
│    reserved     │  │    quantity│                 │
│    updatedAt    │  │    price   │                 │
└─────────────────┘  │    status  │                 │
         ▲           │    createdAt                 │
         │           │    updatedAt                 │
         │           └────────────┘                 │
         │                 │                        │
         │                 │ 1                      │
         │                 │                        │
         │                 ├──────────┐             │
         │                 │          │             │
         │ *               │          │             │
┌──────────────────┐       │ *        │ *           │
│      USER        │       ▼          ▼             │
├──────────────────┤  ┌──────────────────────────┐  │
│ PK id (cuid)     │  │        TRADE             │  │
│ UK address       │  ├──────────────────────────┤  │
│    legalName     │  │ PK id (cuid)             │  │
│    passportPhoto │  │ FK assetId               │──┘
│    createdAt     │  │ FK buyOrderId            │
│    updatedAt     │  │ FK sellOrderId           │
└──────────────────┘  │    quantity              │
                      │    price                 │
                      │    timestamp             │
                      └──────────────────────────┘


═══════════════════════════════════════════════════════════════════════════════
                              RELATIONSHIPS
═══════════════════════════════════════════════════════════════════════════════

USER (1) ──────── (*) PLATFORM_BALANCE
  │                        │
  │                        └─ Tracks user's balance per asset
  │
  └─ (1) ──────── (*) ORDER
                   │
                   └─ User's buy/sell orders


ASSET (1) ──────── (*) PLATFORM_BALANCE
   │                        │
   │                        └─ Balance for each user-asset pair
   │
   ├─ (1) ──────── (*) ORDER
   │                    │
   │                    └─ Orders for this asset
   │
   └─ (1) ──────── (*) TRADE
                        │
                        └─ Trade history for asset


ORDER (1) ──────── (*) TRADE  [as BuyOrder]
ORDER (1) ──────── (*) TRADE  [as SellOrder]
   │
   └─ Each trade links to one buy order and one sell order


═══════════════════════════════════════════════════════════════════════════════
                          DETAILED FIELD DESCRIPTIONS
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│ ASSET TABLE                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ id              : Unique identifier (cuid)                                   │
│ name            : Full name ("Triangle", "Clove Company")                    │
│ symbol          : Trading symbol ("TRG", "CLV") - UNIQUE                     │
│ type            : STABLECOIN | SHARE | BOND                                  │
│ contractAddress : Blockchain address (0x...) - UNIQUE                        │
│ decimals        : Token precision (default 18)                               │
│ priceHistory    : JSON array of {timestamp, price} - for charts              │
│ createdAt       : Timestamp of creation                                      │
│                                                                              │
│ EXAMPLE:                                                                     │
│   {                                                                          │
│     symbol: "TRG",                                                           │
│     name: "Triangle",                                                        │
│     type: "STABLECOIN",                                                      │
│     contractAddress: "0x5fbd2315...",                                        │
│     priceHistory: [                                                          │
│       {timestamp: "2024-03-01T10:00:00Z", price: "1.00"},                    │
│       {timestamp: "2024-03-01T11:30:00Z", price: "1.01"}                     │
│     ]                                                                        │
│   }                                                                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ USER TABLE                                                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ id            : Unique identifier (cuid)                                     │
│ address       : Ethereum wallet address (0x...) - UNIQUE                     │
│ legalName     : Full legal name ("Aya Merchant")                             │
│ passportPhoto : S3 URL or file path (optional)                               │
│ createdAt     : Registration timestamp                                       │
│ updatedAt     : Last modification timestamp (auto-updated)                   │
│                                                                              │
│ EXAMPLE:                                                                     │
│   {                                                                          │
│     address: "0xaya123...",                                                  │
│     legalName: "Aya Merchant",                                               │
│     passportPhoto: "s3://bucket/passports/aya.jpg"                           │
│   }                                                                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ PLATFORM_BALANCE TABLE                                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ id        : Unique identifier (cuid)                                         │
│ userId    : Foreign key → User                                               │
│ assetId   : Foreign key → Asset                                              │
│ balance   : Available balance (String for precision)                         │
│ reserved  : Amount locked in pending orders (String)                         │
│ updatedAt : Last balance update                                              │
│                                                                              │
│ UNIQUE CONSTRAINT: (userId, assetId) - One balance per user-asset pair       │
│                                                                              │
│ EXAMPLE:                                                                     │
│   Aya has 200 TRG deposited, 50 TRG in pending sell orders:                 │
│   {                                                                          │
│     userId: "user_aya",                                                      │
│     assetId: "asset_trg",                                                    │
│     balance: "150.0",    // Available                                        │
│     reserved: "50.0"     // Locked in orders                                 │
│   }                                                                          │
│                                                                              │
│ NOTE: balance + reserved = total deposited to platform                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ ORDER TABLE                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ id        : Unique identifier (cuid)                                         │
│ userId    : Foreign key → User (who placed the order)                        │
│ assetId   : Foreign key → Asset (what asset to trade)                        │
│ type      : BUY | SELL                                                       │
│ quantity  : Amount to trade (String for precision)                           │
│ price     : Price per unit in TRG (String)                                   │
│ status    : PENDING | PARTIALLY_FILLED | FILLED | CANCELLED                  │
│ createdAt : Order creation time                                              │
│ updatedAt : Last status change                                               │
│                                                                              │
│ EXAMPLE:                                                                     │
│   Aya wants to sell 5 CLV shares at 9 TRG each:                             │
│   {                                                                          │
│     userId: "user_aya",                                                      │
│     assetId: "asset_clv",                                                    │
│     type: "SELL",                                                            │
│     quantity: "5.0",                                                         │
│     price: "9.0",                                                            │
│     status: "PENDING"                                                        │
│   }                                                                          │
│                                                                              │
│ INDEXES:                                                                     │
│   - userId (find user's orders)                                              │
│   - assetId (find orders for asset)                                          │
│   - status (find pending orders for matching)                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ TRADE TABLE                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ id          : Unique identifier (cuid)                                       │
│ assetId     : Foreign key → Asset (what was traded)                          │
│ buyOrderId  : Foreign key → Order (the buy side)                             │
│ sellOrderId : Foreign key → Order (the sell side)                            │
│ quantity    : Amount matched (String)                                        │
│ price       : Execution price (String)                                       │
│ timestamp   : When trade executed                                            │
│                                                                              │
│ EXAMPLE:                                                                     │
│   Beatriz's buy order matched with Aya's sell order:                        │
│   {                                                                          │
│     assetId: "asset_clv",                                                    │
│     buyOrderId: "order_beatriz_buy",   // Beatriz buys                       │
│     sellOrderId: "order_aya_sell",     // Aya sells                          │
│     quantity: "3.0",                   // 3 CLV shares                       │
│     price: "9.0",                      // At 9 TRG per share                 │
│     timestamp: "2024-03-19T14:30:00Z"                                        │
│   }                                                                          │
│                                                                              │
│ USAGE:                                                                       │
│   - Updates Asset.priceHistory                                               │
│   - Updates Order.status (FILLED or PARTIALLY_FILLED)                        │
│   - Updates PlatformBalance for both users                                   │
│                                                                              │
│ INDEX: timestamp (for historical queries and charts)                         │
└─────────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════════
                              DATA FLOW EXAMPLES
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│ SCENARIO 1: Aya Deposits 200 TRG to Platform                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ 1. Aya approves Vault contract to spend her TRG                             │
│ 2. Aya calls vault.deposit(TRG_address, 200)                                │
│ 3. Backend monitors Deposited event                                          │
│ 4. Create/Update PlatformBalance:                                            │
│    {                                                                         │
│      userId: "aya",                                                          │
│      assetId: "TRG",                                                         │
│      balance: "200.0",  // ← Updated                                         │
│      reserved: "0.0"                                                         │
│    }                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ SCENARIO 2: Aya Creates Sell Order (5 CLV @ 9 TRG)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ 1. Check Aya's PlatformBalance for CLV:                                     │
│    balance: 10.0, reserved: 0.0 → OK, has 10 CLV available                  │
│                                                                              │
│ 2. Create Order:                                                             │
│    {                                                                         │
│      userId: "aya",                                                          │
│      assetId: "CLV",                                                         │
│      type: "SELL",                                                           │
│      quantity: "5.0",                                                        │
│      price: "9.0",                                                           │
│      status: "PENDING"                                                       │
│    }                                                                         │
│                                                                              │
│ 3. Reserve CLV in PlatformBalance:                                           │
│    {                                                                         │
│      balance: "5.0",    // 10 - 5                                            │
│      reserved: "5.0"    // 0 + 5                                             │
│    }                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ SCENARIO 3: Beatriz Creates Buy Order (3 CLV @ market price)                │
│             → Matches with Aya's Sell Order                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ 1. Beatriz creates BUY order (3 CLV @ 10 TRG - market price)                │
│                                                                              │
│ 2. Order Matching Engine finds Aya's SELL order (5 CLV @ 9 TRG)             │
│    → Best price (9 < 10), so MATCH!                                          │
│                                                                              │
│ 3. Create Trade:                                                             │
│    {                                                                         │
│      assetId: "CLV",                                                         │
│      buyOrderId: "beatriz_order_id",                                         │
│      sellOrderId: "aya_order_id",                                            │
│      quantity: "3.0",                                                        │
│      price: "9.0",      // Aya's asking price                                │
│      timestamp: now()                                                        │
│    }                                                                         │
│                                                                              │
│ 4. Update Aya's Order:                                                       │
│    status: "PARTIALLY_FILLED"  // 5 - 3 = 2 remaining                        │
│    quantity: "2.0"             // Updated to remaining                       │
│                                                                              │
│ 5. Update Beatriz's Order:                                                   │
│    status: "FILLED"            // All 3 filled                               │
│                                                                              │
│ 6. Update Balances:                                                          │
│    Aya's TRG balance:    +27.0  (3 × 9)                                      │
│    Aya's CLV reserved:   -3.0   (3 sold)                                     │
│    Beatriz's CLV balance: +3.0  (3 bought)                                   │
│    Beatriz's TRG balance: -27.0 (3 × 9)                                      │
│                                                                              │
│ 7. Update Asset.priceHistory:                                                │
│    CLV.priceHistory.push({timestamp: now(), price: "9.0"})                   │
└─────────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════════
                               QUERY PATTERNS
═══════════════════════════════════════════════════════════════════════════════

-- Get user's portfolio
SELECT 
  a.symbol,
  a.name,
  pb.balance,
  pb.reserved
FROM platform_balances pb
JOIN assets a ON pb.assetId = a.id
WHERE pb.userId = 'user_aya';

-- Get pending orders for CLV asset
SELECT 
  o.*,
  u.legalName
FROM orders o
JOIN users u ON o.userId = u.id
WHERE o.assetId = 'asset_clv'
  AND o.status = 'PENDING'
ORDER BY o.price ASC, o.createdAt ASC;  -- Price-time priority

-- Get trade history for CLV
SELECT 
  t.timestamp,
  t.quantity,
  t.price,
  buyer.legalName as buyer,
  seller.legalName as seller
FROM trades t
JOIN orders buyOrder ON t.buyOrderId = buyOrder.id
JOIN orders sellOrder ON t.sellOrderId = sellOrder.id
JOIN users buyer ON buyOrder.userId = buyer.id
JOIN users seller ON sellOrder.userId = seller.id
WHERE t.assetId = 'asset_clv'
ORDER BY t.timestamp DESC;

-- Get asset price history (for charts)
SELECT 
  symbol,
  priceHistory
FROM assets
WHERE symbol = 'CLV';


═══════════════════════════════════════════════════════════════════════════════
                            CONSTRAINTS & INDEXES
═══════════════════════════════════════════════════════════════════════════════

PRIMARY KEYS:
  ✓ All tables use cuid() for unique IDs

UNIQUE CONSTRAINTS:
  ✓ Asset.symbol                          (no duplicate symbols)
  ✓ Asset.contractAddress                 (one contract per asset)
  ✓ User.address                          (one user per wallet)
  ✓ PlatformBalance(userId, assetId)      (one balance per user-asset)

FOREIGN KEYS (with CASCADE DELETE):
  ✓ PlatformBalance.userId  → User.id     (delete balances if user deleted)
  ✓ PlatformBalance.assetId → Asset.id    (delete balances if asset removed)
  ✓ Order.userId            → User.id     (delete orders if user deleted)
  ✓ Order.assetId           → Asset.id    (delete orders if asset removed)
  ✓ Trade.assetId           → Asset.id
  ✓ Trade.buyOrderId        → Order.id
  ✓ Trade.sellOrderId       → Order.id

INDEXES (for query performance):
  ✓ PlatformBalance: (userId), (assetId)
  ✓ Order: (userId), (assetId), (status)
  ✓ Trade: (timestamp)


═══════════════════════════════════════════════════════════════════════════════
                              SAMPLE DATA
═══════════════════════════════════════════════════════════════════════════════

ASSETS:
┌────────┬──────────────────┬────────────┬──────────────────────┐
│ symbol │ name             │ type       │ contractAddress      │
├────────┼──────────────────┼────────────┼──────────────────────┤
│ TRG    │ Triangle         │ STABLECOIN │ 0x5fbd2315...        │
│ CLV    │ Clove Company    │ SHARE      │ 0x7abc1234...        │
│ ROO    │ Rooibos Limited  │ SHARE      │ 0x9def5678...        │
│ GOV    │ Government Bonds │ BOND       │ 0x3ghi9012...        │
└────────┴──────────────────┴────────────┴──────────────────────┘

USERS:
┌─────────────┬──────────────┬──────────────────────────┐
│ legalName   │ address      │ passportPhoto            │
├─────────────┼──────────────┼──────────────────────────┤
│ Aya Merchant│ 0xaya123...  │ s3://bucket/aya.jpg      │
│ Beatriz Lee │ 0xbea456...  │ s3://bucket/beatriz.jpg  │
└─────────────┴──────────────┴──────────────────────────┘

PLATFORM_BALANCES (after populate script):
┌──────────────┬────────┬─────────┬──────────┐
│ user         │ asset  │ balance │ reserved │
├──────────────┼────────┼─────────┼──────────┤
│ Aya          │ TRG    │ 200.0   │ 0.0      │
│ Aya          │ CLV    │ 10.0    │ 0.0      │
│ Beatriz      │ TRG    │ 150.0   │ 0.0      │
│ Beatriz      │ ROO    │ 20.0    │ 0.0      │
└──────────────┴────────┴─────────┴──────────┘
```