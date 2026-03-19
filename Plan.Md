# 📋 **Financial Instruments Platform - Complete Project Plan**

**Version:** 2.0 (Foundry + Viem Edition)

---

## 📌 **Project Overview**

**Name:** International Settlement Platform  
**Type:** Blockchain-based Financial Instruments Trading Platform  
**Duration:** 14-18 days (10-12 with AI assistance)  
**Difficulty:** ⭐⭐⭐⭐ (Advanced)

**Tech Stack:**
- **Blockchain:** Ethereum (Geth + Clique PoA) - 3 validators (reuse node-dashboard)
- **Smart Contracts:** Solidity 0.8.20+ with **Foundry** ⚡
- **Backend:** Node.js + TypeScript + Express.js
- **Database:** PostgreSQL + Prisma ORM
- **Frontend:** Next.js 14 + TailwindCSS + Recharts
- **Web3:** wagmi + **viem** + RainbowKit

---

## 🎯 **Project Requirements Summary**

### **Core Features:**
1. ✅ Private blockchain network (3+ validators) - **REUSE from node-dashboard**
2. ✅ 4 types of financial instruments (TRG, CLV, ROO, GOV)
3. ✅ Marketplace with order book
4. ✅ Centralized order matching (off-chain)
5. ✅ Vault smart contract (multi-asset custody)
6. ✅ Web interface (Homepage, Asset pages, Portfolio, FAQ)
7. ✅ Populate script (initial distribution to Aya & Beatriz)
8. ✅ Complete documentation

### **Financial Instruments:**

| Asset | Type | Initial Supply | Features |
|-------|------|----------------|----------|
| **TRG** | Stablecoin (ERC20) | 4,000 units | Mintable, Burnable |
| **CLV** | Share (ERC20) | 100 shares | Dividend payouts |
| **ROO** | Share (ERC20) | 100 shares | Dividend payouts |
| **GOV** | Bond (Custom) | 20 bonds @ 200 TRG | Serial numbers, 10% interest, 1-year maturity |

### **Initial Distribution (Populate Script):**
- **Aya:** 200 TRG, 10 CLV, 2 GOV bonds
- **Beatriz:** 150 TRG, 20 ROO, 5 GOV bonds

---

## 📁 **Project Structure**

```
financial-instruments/
├── blockchain/                     # Private network (REUSE from node-dashboard)
│   ├── docker-compose.yml         # 3 Geth validators
│   ├── config/
│   │   └── genesis.json
│   └── start-network.sh
│
├── contracts/                      # Foundry project
│   ├── src/
│   │   ├── TRG.sol                # Stablecoin (ERC20)
│   │   ├── ShareToken.sol         # Base for CLV & ROO
│   │   ├── BondToken.sol          # GOV bonds
│   │   └── Vault.sol              # Multi-asset vault
│   ├── test/
│   │   ├── TRG.t.sol
│   │   ├── ShareToken.t.sol
│   │   ├── BondToken.t.sol
│   │   └── Vault.t.sol
│   ├── script/
│   │   ├── Deploy.s.sol
│   │   └── Populate.s.sol         # Aya & Beatriz distribution
│   ├── foundry.toml
│   └── remappings.txt
│
├── backend/                        # API server
│   ├── src/
│   │   ├── index.ts
│   │   ├── controllers/
│   │   │   ├── assets.controller.ts
│   │   │   ├── orders.controller.ts
│   │   │   ├── users.controller.ts
│   │   │   └── vault.controller.ts
│   │   ├── services/
│   │   │   ├── blockchain.service.ts    # Uses viem
│   │   │   ├── order-matching.service.ts
│   │   │   └── deposit-monitor.service.ts
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── uploads/                    # Passport photos
│   ├── .env.example
│   └── package.json
│
├── frontend/                       # Next.js app
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx               # Homepage
│   │   ├── asset/
│   │   │   └── [symbol]/
│   │   │       └── page.tsx       # CLV, ROO, GOV pages
│   │   ├── portfolio/
│   │   │   └── page.tsx
│   │   └── faq/
│   │       └── page.tsx
│   ├── components/
│   │   ├── ConnectWallet.tsx
│   │   ├── PriceChart.tsx
│   │   ├── OrderForm.tsx
│   │   ├── OrderBook.tsx
│   │   ├── PortfolioPieChart.tsx
│   │   └── HoldingsTable.tsx
│   ├── lib/
│   │   ├── contracts.ts           # Contract ABIs & addresses
│   │   ├── viem.ts                # Viem client config
│   │   └── wagmi.ts               # Wagmi config
│   └── package.json
│
├── docs/                           # Documentation
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DEPLOYMENT.md
│   ├── CONTRACTS.md
│   └── FAQ_CONTENT.md
│
├── scripts/
│   └── check-deployment.sh
│
├── .gitignore
├── README.md
└── PROJECT_PLAN.md                # This file!
```

---

## 📅 **Development Timeline (18 Days)**

---

## **PHASE 1: Setup & Learning (Days 1-3)**

---

### **Day 1: Environment Setup & Foundry Basics**

**Morning (4 hours):**
- [ ] Install Foundry
  ```bash
  curl -L https://foundry.paradigm.xyz | bash
  foundryup
  ```
- [ ] Set up project structure
  ```bash
  mkdir financial-instruments
  cd financial-instruments
  mkdir blockchain backend frontend docs
  git init
  ```
- [ ] Initialize Foundry project
  ```bash
  cd contracts
  forge init
  ```
- [ ] Configure `foundry.toml`
  ```toml
  [profile.default]
  src = "src"
  out = "out"
  libs = ["lib"]
  solc_version = "0.8.20"
  optimizer = true
  optimizer_runs = 200
  
  [rpc_endpoints]
  localhost = "http://localhost:8545"
  ```

**Afternoon (4 hours):**
- [ ] Learn Foundry basics
  - Read: https://book.getfoundry.sh/
  - Complete: "Getting Started" tutorial
  - Practice: Write simple test with `forge test`
- [ ] Install OpenZeppelin contracts
  ```bash
  forge install OpenZeppelin/openzeppelin-contracts
  ```
- [ ] Configure remappings
  ```
  @openzeppelin/=lib/openzeppelin-contracts/
  ```

**Evening (2 hours):**
- [ ] Start CryptoZombies Lesson 1
- [ ] Read Solidity basics

**Deliverables:**
- ✅ Foundry installed and working
- ✅ Project structure created
- ✅ OpenZeppelin imported
- ✅ Basic Solidity knowledge

**Time:** 10 hours

---

### **Day 2: Solidity Deep Dive**

**Full Day (8-10 hours):**
- [ ] Complete CryptoZombies Lessons 2-6
  - Focus on: contracts, functions, modifiers, events
- [ ] Read Solidity by Example (https://solidity-by-example.org/)
  - ERC20 section
  - Mapping section
  - Struct section
  - Events section
- [ ] Study OpenZeppelin ERC20 implementation
  ```bash
  # View OpenZeppelin ERC20 code
  cat lib/openzeppelin-contracts/contracts/token/ERC20/ERC20.sol
  ```
- [ ] Understand key concepts:
  - [ ] `transfer()` vs `transferFrom()`
  - [ ] `approve()` and allowances
  - [ ] `msg.sender` and `msg.value`
  - [ ] Events and `emit`
  - [ ] Modifiers (`onlyOwner`, custom modifiers)

**Deliverables:**
- ✅ Solidity fundamentals mastered
- ✅ ERC20 standard understood
- ✅ Token approval pattern clear

**Time:** 8-10 hours

---

### **Day 3: Database Design & Order Matching**

**Morning (4 hours):**
- [ ] Design Prisma schema
  ```prisma
  // See full schema in appendix
  ```
- [ ] Create ER diagram
- [ ] Plan API endpoints

**Afternoon (4 hours):**
- [ ] Study order matching algorithms
  - Price-time priority
  - Order book structure
- [ ] Write pseudocode for matching engine
  ```typescript
  // Algorithm:
  // 1. New BUY order arrives
  // 2. Find all SELL orders for same asset
  // 3. Sort by price (ASC), then time (ASC)
  // 4. Match until BUY order filled or no more matches
  // 5. Update order statuses
  // 6. Record trades in price history
  ```
- [ ] Design trade execution flow

**Deliverables:**
- ✅ Database schema designed
- ✅ Order matching algorithm planned
- ✅ Architecture diagram created

**Time:** 8 hours

---

## **PHASE 2: Smart Contracts with Foundry (Days 4-6)**

---

### **Day 4: TRG Stablecoin & ShareToken**

**Morning (4 hours): TRG Stablecoin**

- [ ] Create `src/TRG.sol`
  ```solidity
  // SPDX-License-Identifier: MIT
  pragma solidity ^0.8.20;
  
  import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
  import "@openzeppelin/contracts/access/Ownable.sol";
  
  contract TRG is ERC20, Ownable {
      constructor(uint256 initialSupply) ERC20("Triangle", "TRG") Ownable(msg.sender) {
          _mint(msg.sender, initialSupply * 10**decimals());
      }
      
      function mint(address to, uint256 amount) public onlyOwner {
          _mint(to, amount);
      }
      
      function burn(uint256 amount) public {
          _burn(msg.sender, amount);
      }
  }
  ```

- [ ] Create test `test/TRG.t.sol`
  ```solidity
  // SPDX-License-Identifier: MIT
  pragma solidity ^0.8.20;
  
  import "forge-std/Test.sol";
  import "../src/TRG.sol";
  
  contract TRGTest is Test {
      TRG public trg;
      address owner = address(1);
      address user = address(2);
      
      function setUp() public {
          vm.prank(owner);
          trg = new TRG(4000);
      }
      
      function testInitialSupply() public {
          assertEq(trg.totalSupply(), 4000 * 10**18);
      }
      
      function testMint() public {
          vm.prank(owner);
          trg.mint(user, 1000 * 10**18);
          assertEq(trg.balanceOf(user), 1000 * 10**18);
      }
      
      function testBurn() public {
          vm.prank(owner);
          trg.mint(user, 1000 * 10**18);
          
          vm.prank(user);
          trg.burn(500 * 10**18);
          assertEq(trg.balanceOf(user), 500 * 10**18);
      }
      
      function testMintUnauthorized() public {
          vm.prank(user);
          vm.expectRevert();
          trg.mint(user, 100);
      }
  }
  ```

- [ ] Run tests: `forge test -vv`

**Afternoon (4 hours): ShareToken with Dividends**

- [ ] Create `src/ShareToken.sol`
  ```solidity
  // SPDX-License-Identifier: MIT
  pragma solidity ^0.8.20;
  
  import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
  import "@openzeppelin/contracts/access/Ownable.sol";
  import "./TRG.sol";
  
  contract ShareToken is ERC20, Ownable {
      TRG public immutable stablecoin;
      uint256 public totalDividends;
      mapping(address => uint256) public claimedDividends;
      
      event DividendPaid(uint256 amount);
      event DividendClaimed(address indexed holder, uint256 amount);
      
      constructor(
          string memory name,
          string memory symbol,
          uint256 initialSupply,
          address _stablecoin
      ) ERC20(name, symbol) Ownable(msg.sender) {
          stablecoin = TRG(_stablecoin);
          _mint(msg.sender, initialSupply * 10**decimals());
      }
      
      function payDividend(uint256 amount) external onlyOwner {
          require(stablecoin.transferFrom(msg.sender, address(this), amount), "Transfer failed");
          totalDividends += amount;
          emit DividendPaid(amount);
      }
      
      function claimDividend() external {
          uint256 balance = balanceOf(msg.sender);
          require(balance > 0, "No shares owned");
          
          uint256 totalShares = totalSupply();
          uint256 entitlement = (totalDividends * balance) / totalShares;
          uint256 claimed = claimedDividends[msg.sender];
          uint256 claimable = entitlement - claimed;
          
          require(claimable > 0, "No dividend to claim");
          
          claimedDividends[msg.sender] = entitlement;
          require(stablecoin.transfer(msg.sender, claimable), "Transfer failed");
          
          emit DividendClaimed(msg.sender, claimable);
      }
      
      function getClaimableDividend(address holder) public view returns (uint256) {
          uint256 balance = balanceOf(holder);
          if (balance == 0) return 0;
          
          uint256 totalShares = totalSupply();
          uint256 entitlement = (totalDividends * balance) / totalShares;
          uint256 claimed = claimedDividends[holder];
          
          return entitlement > claimed ? entitlement - claimed : 0;
      }
  }
  ```

- [ ] Create test `test/ShareToken.t.sol`
- [ ] Test dividend distribution
- [ ] Test proportional claims

**Deliverables:**
- ✅ TRG.sol (stablecoin) ✅
- ✅ ShareToken.sol (CLV & ROO base) ✅
- ✅ Tests passing ✅

**Time:** 8 hours

---

### **Day 5: Bond Contract (GOV)**

**Full Day (8-10 hours)**

- [ ] Create `src/BondToken.sol`
  ```solidity
  // SPDX-License-Identifier: MIT
  pragma solidity ^0.8.20;
  
  import "@openzeppelin/contracts/access/Ownable.sol";
  import "./TRG.sol";
  
  contract BondToken is Ownable {
      TRG public immutable stablecoin;
      
      struct Bond {
          uint256 serialNumber;
          uint256 principal;        // In TRG (e.g., 200 * 10**18)
          uint256 interestRate;     // In basis points (e.g., 1000 = 10%)
          uint256 issueDate;
          uint256 maturityDate;
          address owner;
          bool repaid;
      }
      
      mapping(uint256 => Bond) public bonds;
      uint256 public bondCount;
      
      event BondIssued(uint256 indexed serialNumber, address indexed owner, uint256 principal);
      event BondTransferred(uint256 indexed serialNumber, address indexed from, address indexed to);
      event BondRepaid(uint256 indexed serialNumber, uint256 amount);
      
      constructor(address _stablecoin) Ownable(msg.sender) {
          stablecoin = TRG(_stablecoin);
      }
      
      function issueBond(
          address to,
          uint256 principal,
          uint256 interestRate
      ) external onlyOwner returns (uint256) {
          bondCount++;
          uint256 serialNumber = bondCount;
          
          bonds[serialNumber] = Bond({
              serialNumber: serialNumber,
              principal: principal,
              interestRate: interestRate,
              issueDate: block.timestamp,
              maturityDate: block.timestamp + 365 days,
              owner: to,
              repaid: false
          });
          
          emit BondIssued(serialNumber, to, principal);
          return serialNumber;
      }
      
      function transferBond(uint256 serialNumber, address to) external {
          Bond storage bond = bonds[serialNumber];
          require(bond.owner == msg.sender, "Not bond owner");
          require(!bond.repaid, "Bond already repaid");
          require(to != address(0), "Invalid recipient");
          
          address from = bond.owner;
          bond.owner = to;
          
          emit BondTransferred(serialNumber, from, to);
      }
      
      function repayBond(uint256 serialNumber) external onlyOwner {
          Bond storage bond = bonds[serialNumber];
          require(!bond.repaid, "Already repaid");
          require(block.timestamp >= bond.maturityDate, "Not matured yet");
          
          uint256 interest = (bond.principal * bond.interestRate) / 10000;
          uint256 totalAmount = bond.principal + interest;
          
          bond.repaid = true;
          require(stablecoin.transfer(bond.owner, totalAmount), "Transfer failed");
          
          emit BondRepaid(serialNumber, totalAmount);
      }
      
      function getBond(uint256 serialNumber) external view returns (Bond memory) {
          return bonds[serialNumber];
      }
      
      function getBondsByOwner(address owner) external view returns (uint256[] memory) {
          uint256[] memory result = new uint256[](bondCount);
          uint256 count = 0;
          
          for (uint256 i = 1; i <= bondCount; i++) {
              if (bonds[i].owner == owner && !bonds[i].repaid) {
                  result[count] = i;
                  count++;
              }
          }
          
          // Resize array
          uint256[] memory ownedBonds = new uint256[](count);
          for (uint256 i = 0; i < count; i++) {
              ownedBonds[i] = result[i];
          }
          
          return ownedBonds;
      }
  }
  ```

- [ ] Create comprehensive tests
  - [ ] Bond issuance
  - [ ] Bond transfer
  - [ ] Bond repayment calculation
  - [ ] Maturity date enforcement
  - [ ] Owner queries
- [ ] Test edge cases
  - [ ] Transfer already repaid bond (should fail)
  - [ ] Repay before maturity (should fail)
  - [ ] Non-owner transfer (should fail)

**Deliverables:**
- ✅ BondToken.sol ✅
- ✅ 15+ tests passing ✅

**Time:** 8-10 hours

---

### **Day 6: Vault Contract**

**Morning (4 hours): Vault Implementation**

- [ ] Create `src/Vault.sol`
  ```solidity
  // SPDX-License-Identifier: MIT
  pragma solidity ^0.8.20;
  
  import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
  import "@openzeppelin/contracts/access/Ownable.sol";
  
  contract Vault is Ownable {
      // user => token => amount
      mapping(address => mapping(address => uint256)) public deposits;
      
      event Deposited(address indexed user, address indexed token, uint256 amount);
      event Withdrawn(address indexed user, address indexed token, uint256 amount);
      
      constructor() Ownable(msg.sender) {}
      
      function deposit(address token, uint256 amount) external {
          require(amount > 0, "Amount must be > 0");
          require(IERC20(token).transferFrom(msg.sender, address(this), amount), "Transfer failed");
          
          deposits[msg.sender][token] += amount;
          
          emit Deposited(msg.sender, token, amount);
      }
      
      function operateWithdrawal(
          address user,
          address token,
          uint256 amount
      ) external onlyOwner {
          require(deposits[user][token] >= amount, "Insufficient balance");
          
          deposits[user][token] -= amount;
          require(IERC20(token).transfer(user, amount), "Transfer failed");
          
          emit Withdrawn(user, token, amount);
      }
      
      function getDeposit(address user, address token) external view returns (uint256) {
          return deposits[user][token];
      }
  }
  ```

**Afternoon (4 hours): Vault Testing**

- [ ] Create `test/Vault.t.sol`
  ```solidity
  contract VaultTest is Test {
      Vault public vault;
      TRG public trg;
      
      address platform = address(1);
      address user = address(2);
      
      function setUp() public {
          vm.prank(platform);
          vault = new Vault();
          
          vm.prank(platform);
          trg = new TRG(10000);
          
          // Give user some TRG
          vm.prank(platform);
          trg.transfer(user, 1000 * 10**18);
      }
      
      function testDeposit() public {
          vm.startPrank(user);
          trg.approve(address(vault), 500 * 10**18);
          vault.deposit(address(trg), 500 * 10**18);
          vm.stopPrank();
          
          assertEq(vault.getDeposit(user, address(trg)), 500 * 10**18);
      }
      
      function testWithdrawal() public {
          // User deposits
          vm.startPrank(user);
          trg.approve(address(vault), 500 * 10**18);
          vault.deposit(address(trg), 500 * 10**18);
          vm.stopPrank();
          
          // Platform withdraws on behalf of user
          vm.prank(platform);
          vault.operateWithdrawal(user, address(trg), 200 * 10**18);
          
          assertEq(vault.getDeposit(user, address(trg)), 300 * 10**18);
          assertEq(trg.balanceOf(user), 700 * 10**18);
      }
  }
  ```

- [ ] Test deposit flow
- [ ] Test withdrawal authorization
- [ ] Test multiple tokens
- [ ] Test insufficient balance

**Deliverables:**
- ✅ Vault.sol ✅
- ✅ Integration tests ✅
- ✅ Approve → Deposit → Withdraw flow working ✅

**Time:** 8 hours

---

## **PHASE 3: Backend with Viem (Days 7-10)**

---

### **Day 7: Backend Setup & Database**

**Morning (4 hours): Project Setup**

- [ ] Initialize backend
  ```bash
  cd backend
  npm init -y
  npm install express typescript @types/express @types/node
  npm install prisma @prisma/client
  npm install viem dotenv cors multer
  npm install -D tsx nodemon
  ```

- [ ] Configure TypeScript (`tsconfig.json`)
  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "module": "commonjs",
      "lib": ["ES2022"],
      "outDir": "./dist",
      "rootDir": "./src",
      "strict": true,
      "esModuleInterop": true,
      "skipLibCheck": true,
      "forceConsistentCasingInFileNames": true
    },
    "include": ["src/**/*"],
    "exclude": ["node_modules"]
  }
  ```

**Afternoon (4 hours): Database Schema & Setup**

- [ ] Add `docker-compose.yml` (reuse from nft-marketplace)
  ```yaml
  version: '3.8'
  services:
    postgres:
      image: postgres:15-alpine
      container_name: financial-instruments-db
      environment:
        POSTGRES_USER: fiuser
        POSTGRES_PASSWORD: fipassword
        POSTGRES_DB: financial_instruments
      ports:
        - "5432:5432"
      volumes:
        - postgres_data:/var/lib/postgresql/data
      healthcheck:
        test: ["CMD-SHELL", "pg_isready -U fiuser"]
        interval: 10s
        timeout: 5s
        retries: 5
    
    pgadmin:
      image: dpage/pgadmin4:latest
      environment:
        PGADMIN_DEFAULT_EMAIL: admin@local
        PGADMIN_DEFAULT_PASSWORD: admin
      ports:
        - "5050:80"
      depends_on:
        - postgres
  
  volumes:
    postgres_data:
  ```

- [ ] Start database: `docker-compose up -d`

- [ ] Initialize Prisma
  ```bash
  npm install prisma @prisma/client
  npx prisma init
  ```

- [ ] Configure .env
  ```
  DATABASE_URL="postgresql://fiuser:fipassword@localhost:5432/financial_instruments"
  VAULT_ADDRESS=0x...
  TRG_ADDRESS=0x...
  ```

- [ ] Create schema in `prisma/schema.prisma`
  ```prisma
  generator client {
    provider = "prisma-client-js"
  }
  
  datasource db {
    provider = "postgresql"
    url      = env("DATABASE_URL")
  }
  
  model Asset {
    id              String   @id @default(uuid())
    name            String
    symbol          String   @unique
    type            AssetType
    contractAddress String
    decimals        Int      @default(18)
    priceHistory    Json[]   @default([])
    createdAt       DateTime @default(now())
    orders          Order[]
    balances        PlatformBalance[]
  }
  
  model User {
    id            String   @id @default(uuid())
    address       String   @unique
    legalName     String
    passportPhoto String   // File path to uploaded passport
    createdAt     DateTime @default(now())
    updatedAt     DateTime @updatedAt
    orders        Order[]
    balances      PlatformBalance[]
  }
  
  model PlatformBalance {
    id        String   @id @default(uuid())
    userId    String
    assetId   String
    balance   Decimal  @db.Decimal(20, 8) @default(0)   // Total on platform (vault deposits)
    reserved  Decimal  @db.Decimal(20, 8) @default(0)   // In pending orders (locked)
    updatedAt DateTime @updatedAt
    user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
    asset     Asset    @relation(fields: [assetId], references: [id], onDelete: Cascade)
    
    @@unique([userId, assetId])
    @@index([userId])
  }
  
  model Order {
    id        String      @id @default(uuid())
    userId    String
    assetId   String
    type      OrderType
    quantity  Int
    price     Decimal     @db.Decimal(20, 8)
    status    OrderStatus
    createdAt DateTime    @default(now())
    updatedAt DateTime    @updatedAt
    user      User        @relation(fields: [userId], references: [id])
    asset     Asset       @relation(fields: [assetId], references: [id])
    
    @@index([assetId, status, price])
    @@index([userId])
  }
  
  model Trade {
    id          String   @id @default(uuid())
    assetId     String
    buyOrderId  String
    sellOrderId String
    quantity    Int
    price       Decimal  @db.Decimal(20, 8)
    timestamp   DateTime @default(now())
    
    @@index([assetId])
  }
  
  enum AssetType {
    STABLECOIN
    SHARE
    BOND
  }
  
  enum OrderType {
    BUY
    SELL
  }
  
  enum OrderStatus {
    PENDING
    PARTIALLY_FILLED
    FILLED
    CANCELLED
  }
  ```

- [ ] Run migration
  ```bash
  npx prisma migrate dev --name init
  ```

- [ ] Test database
  ```bash
  npx prisma studio  # Opens http://localhost:5555 to inspect DB
  ```

**Deliverables:**
- ✅ Docker Compose running (postgres + pgAdmin) ✅
- ✅ Database schema created (includes PlatformBalance for reserved tracking) ✅
- ✅ Prisma client generated ✅
- ✅ .env configured ✅

**Time:** 8 hours

---

### **Day 8: Viem Integration & Deposit Verification**

**Morning (4 hours): Viem Setup**

- [ ] Create `src/lib/viem.ts`
  ```typescript
  import { createPublicClient, createWalletClient, http } from 'viem';
  import { privateKeyToAccount } from 'viem/accounts';
  import { defineChain } from 'viem';
  
  // Define local chain
  export const localChain = defineChain({
    id: 31337,
    name: 'Financial Instruments Network',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: {
      default: { http: ['http://localhost:8545'] },
      public: { http: ['http://localhost:8545'] },
    },
  });
  
  // Public client (read-only)
  export const publicClient = createPublicClient({
    chain: localChain,
    transport: http(),
  });
  
  // Wallet client (for transactions)
  const account = privateKeyToAccount(process.env.PLATFORM_PRIVATE_KEY as `0x${string}`);
  
  export const walletClient = createWalletClient({
    account,
    chain: localChain,
    transport: http(),
  });
  ```

- [ ] Create `src/lib/contracts.ts` with contract ABIs and addresses
- [ ] Import Foundry-generated ABIs from `contracts/out/`

**Afternoon (4 hours): User Registration & Deposit Verification**

- [ ] Create `src/routes/users.ts`
  ```typescript
  import express, { Router } from 'express';
  import multer from 'multer';
  import { prisma } from '../db';
  
  const router = Router();
  const upload = multer({ dest: 'uploads/passports/', limits: { fileSize: 5*1024*1024 } });
  
  // POST /api/users/register
  router.post('/register', upload.single('passport'), async (req, res) => {
    try {
      const { address, legalName } = req.body;
      const passportPhoto = req.file?.path || '';
      
      if (!address || !legalName) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const existing = await prisma.user.findUnique({ where: { address } });
      if (existing) return res.status(409).json({ error: 'User already registered' });
      
      const user = await prisma.user.create({
        data: { address, legalName, passportPhoto },
      });
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // GET /api/users/:address
  router.get('/:address', async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { address: req.params.address },
      include: { balances: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });
  
  export default router;
  ```

- [ ] Create `src/services/blockchain.service.ts`
  ```typescript
  import { Address, parseEther, formatEther } from 'viem';
  import { publicClient, walletClient } from '../lib/viem';
  import { vaultContract } from '../lib/contracts';
  
  export class BlockchainService {
    async getBalance(userAddress: Address, tokenAddress: Address): Promise<string> {
      const balance = await publicClient.readContract({
        address: tokenAddress,
        abi: vaultContract.abi,
        functionName: 'balanceOf',
        args: [userAddress],
      });
      return formatEther(balance as bigint);
    }
    
    async operateWithdrawal(userAddress: Address, tokenAddress: Address, amount: string): Promise<string> {
      const hash = await vaultContract.write.operateWithdrawal([
        userAddress,
        tokenAddress,
        parseEther(amount),
      ]);
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      return receipt.transactionHash;
    }
    
    async verifyDeposit(txHash: string, userAddress: Address, tokenAddress: Address, amount: string) {
      try {
        const receipt = await publicClient.getTransactionReceipt({ hash: txHash as `0x${string}` });
        if (receipt.status !== 'success') throw new Error('Transaction failed on-chain');
        return { verified: true, block: receipt.blockNumber };
      } catch (error) {
        return { verified: false, error: error.message };
      }
    }
  }
  ```

- [ ] Create `src/routes/deposits.ts`
  ```typescript
  // POST /api/deposits/monitor
  // Frontend sends: { txHash, userAddress, token, amount }
  // Backend: verifies tx → credits platform_balances
  router.post('/monitor', async (req, res) => {
    const { txHash, userAddress, token, amount } = req.body;
    const verified = await blockchainService.verifyDeposit(txHash, userAddress, token, amount);
    
    if (!verified.verified) {
      return res.status(400).json({ error: verified.error });
    }
    
    const balance = await prisma.platformBalance.upsert({
      where: { userId_assetId: { userId: userAddress, assetId: token } },
      update: { balance: { increment: parseFloat(amount) } },
      create: { userId: userAddress, assetId: token, balance: parseFloat(amount), reserved: 0 },
    });
    
    res.json({ success: true, balance });
  });
  ```

**Deliverables:**
- ✅ Viem configured ✅
- ✅ Contract instances created ✅
- ✅ User registration API ✅
- ✅ Deposit verification + balance crediting ✅

**Time:** 8 hours

---

### **Day 9-10: Order Matching Engine & Reserved Balances**

**Day 9 Morning (4 hours): Order Matching Logic**

- [ ] Create `src/services/order-matching.service.ts`
  ```typescript
  import { PrismaClient, Order, OrderType, OrderStatus } from '@prisma/client';
  
  const prisma = new PrismaClient();
  
  export class OrderMatchingService {
    async matchOrder(newOrder: Order, userAddress: string): Promise<void> {
      // Reserve balance when order created
      await this.reserveBalance(userAddress, newOrder.assetId, newOrder.quantity);
      
      if (newOrder.type === OrderType.BUY) {
        await this.matchBuyOrder(newOrder);
      } else {
        await this.matchSellOrder(newOrder);
      }
    }
    
    private async reserveBalance(
      userId: string,
      assetId: string,
      quantity: number
    ): Promise<void> {
      const balance = await prisma.platformBalance.findUnique({
        where: { userId_assetId: { userId, assetId } },
      });
      
      if (!balance || balance.balance - balance.reserved < quantity) {
        throw new Error('Insufficient available balance');
      }
      
      await prisma.platformBalance.update({
        where: { userId_assetId: { userId, assetId } },
        data: { reserved: { increment: quantity } },
      });
    }
    
    private async releaseReserved(
      userId: string,
      assetId: string,
      quantity: number
    ): Promise<void> {
      await prisma.platformBalance.update({
        where: { userId_assetId: { userId, assetId } },
        data: { reserved: { decrement: quantity } },
      });
    }
    
    private async matchBuyOrder(buyOrder: Order): Promise<void> {
      const sellOrders = await prisma.order.findMany({
        where: {
          assetId: buyOrder.assetId,
          type: OrderType.SELL,
          status: OrderStatus.PENDING,
          price: { lte: buyOrder.price },
        },
        orderBy: [{ price: 'asc' }, { createdAt: 'asc' }],
      });
      
      let remainingQuantity = buyOrder.quantity;
      
      for (const sellOrder of sellOrders) {
        if (remainingQuantity === 0) break;
        
        const matchedQuantity = Math.min(remainingQuantity, sellOrder.quantity);
        await this.executeTrade(buyOrder, sellOrder, matchedQuantity);
        remainingQuantity -= matchedQuantity;
      }
      
      if (remainingQuantity === 0) {
        await prisma.order.update({
          where: { id: buyOrder.id },
          data: { status: OrderStatus.FILLED },
        });
      }
    }
    
    private async matchSellOrder(sellOrder: Order): Promise<void> {
      const buyOrders = await prisma.order.findMany({
        where: {
          assetId: sellOrder.assetId,
          type: OrderType.BUY,
          status: OrderStatus.PENDING,
          price: { gte: sellOrder.price },
        },
        orderBy: [{ price: 'desc' }, { createdAt: 'asc' }],
      });
      
      let remainingQuantity = sellOrder.quantity;
      
      for (const buyOrder of buyOrders) {
        if (remainingQuantity === 0) break;
        
        const matchedQuantity = Math.min(remainingQuantity, buyOrder.quantity);
        await this.executeTrade(buyOrder, sellOrder, matchedQuantity);
        remainingQuantity -= matchedQuantity;
      }
      
      if (remainingQuantity === 0) {
        await prisma.order.update({
          where: { id: sellOrder.id },
          data: { status: OrderStatus.FILLED },
        });
      }
    }
    
    private async executeTrade(
      buyOrder: Order,
      sellOrder: Order,
      quantity: number
    ): Promise<void> {
      const tradePrice = sellOrder.price; // Seller sets price
      
      // Record trade
      await prisma.trade.create({
        data: {
          assetId: buyOrder.assetId,
          buyOrderId: buyOrder.id,
          sellOrderId: sellOrder.id,
          quantity,
          price: tradePrice,
        },
      });
      
      await this.updatePriceHistory(buyOrder.assetId, tradePrice);
    }
    
    private async updatePriceHistory(assetId: string, price: any): Promise<void> {
      const asset = await prisma.asset.findUnique({ where: { id: assetId } });
      if (!asset) return;
      
      const priceHistory = asset.priceHistory as any[];
      priceHistory.push({
        timestamp: new Date().toISOString(),
        price: price.toString(),
      });
      
      await prisma.asset.update({
        where: { id: assetId },
        data: { priceHistory },
      });
    }
  }
  ```
      });
      
      if (!asset) return;
      
      const priceHistory = asset.priceHistory as any[];
      priceHistory.push({
        timestamp: new Date().toISOString(),
        price: price.toString(),
      });
      
      await prisma.asset.update({
        where: { id: assetId },
        data: { priceHistory },
      });
    }
  }
  ```

**Day 9 Afternoon + Day 10 (12 hours): Testing**

- [ ] Write comprehensive tests
  - [ ] Single order match
  - [ ] Multiple orders needed to fill
  - [ ] Partial fills
  - [ ] No matches available
  - [ ] Price priority
  - [ ] Time priority
  - [ ] Complex scenarios (5 sell orders, 1 large buy)

- [ ] Test edge cases
  - [ ] Zero quantity orders
  - [ ] Same price different times
  - [ ] Cancelled orders

- [ ] Performance testing
  - [ ] 100 orders matching
  - [ ] 1000 orders in order book

**Deliverables:**
- ✅ Order matching service ✅
- ✅ 30+ test cases ✅
- ✅ Edge cases handled ✅

**Time:** 16 hours (Day 9 + Day 10)

---

## **PHASE 4: Frontend with Viem (Days 11-14)**

---

### **Day 11: Frontend Setup & Wallet**

**Morning (4 hours): Next.js Setup**

- [ ] Create Next.js project
  ```bash
  cd frontend
  npx create-next-app@latest . --typescript --tailwind --app
  ```

- [ ] Install dependencies
  ```bash
  npm install viem wagmi @rainbow-me/rainbowkit
  npm install recharts
  npm install @tanstack/react-query
  ```

- [ ] Configure wagmi in `app/providers.tsx`
  ```typescript
  'use client';
  
  import { WagmiProvider, createConfig, http } from 'wagmi';
  import { defineChain } from 'viem';
  import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
  import { RainbowKitProvider, getDefaultConfig } from '@rainbow-me/rainbowkit';
  import '@rainbow-me/rainbowkit/styles.css';
  
  const localChain = defineChain({
    id: 31337,
    name: 'Financial Instruments',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: {
      default: { http: ['http://localhost:8545'] },
    },
  });
  
  const config = getDefaultConfig({
    appName: 'Financial Instruments Platform',
    projectId: 'YOUR_PROJECT_ID', // Get from walletconnect.com
    chains: [localChain],
    transports: {
      [localChain.id]: http(),
    },
  });
  
  const queryClient = new QueryClient();
  
  export function Providers({ children }: { children: React.ReactNode }) {
    return (
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider>
            {children}
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    );
  }
  ```

**Afternoon (4 hours): Wallet Connection**

- [ ] Create `components/ConnectWallet.tsx`
  ```typescript
  'use client';
  
  import { ConnectButton } from '@rainbow-me/rainbowkit';
  
  export function ConnectWallet() {
    return (
      <ConnectButton />
    );
  }
  ```

- [ ] Update `app/layout.tsx` to include Providers
- [ ] Test wallet connection
- [ ] Display user address

**Deliverables:**
- ✅ Next.js app created ✅
- ✅ Wagmi configured ✅
- ✅ Wallet connection working ✅

**Time:** 8 hours

---

### **Day 12: Homepage & Asset Pages**

**Morning (4 hours): Homepage**

- [ ] Create `app/page.tsx`
  ```typescript
  import { ConnectWallet } from '@/components/ConnectWallet';
  import Link from 'next/link';
  
  export default function HomePage() {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <nav className="p-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Financial Instruments</h1>
          <ConnectWallet />
        </nav>
        
        <main className="container mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold mb-4">
              Trade Financial Instruments On-Chain
            </h2>
            <p className="text-xl text-gray-600">
              Stablecoins, Shares, and Bonds in a decentralized marketplace
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <AssetCard symbol="CLV" name="Clove Company" price={10} />
            <AssetCard symbol="ROO" name="Rooibos Limited" price={10} />
            <AssetCard symbol="GOV" name="Government Bonds" price={200} />
          </div>
        </main>
      </div>
    );
  }
  
  function AssetCard({ symbol, name, price }: { symbol: string; name: string; price: number }) {
    return (
      <Link href={`/asset/${symbol}`}>
        <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition">
          <h3 className="text-2xl font-bold mb-2">{symbol}</h3>
          <p className="text-gray-600 mb-4">{name}</p>
          <p className="text-3xl font-bold text-blue-600">{price} TRG</p>
        </div>
      </Link>
    );
  }
  ```

**Afternoon (4 hours): Asset Page**

- [ ] Create `app/asset/[symbol]/page.tsx`
- [ ] Fetch asset data
- [ ] Display asset info
- [ ] Create price chart component (placeholder)
- [ ] Create order form component (placeholder)

**Deliverables:**
- ✅ Homepage ✅
- ✅ Asset page template ✅

**Time:** 8 hours

---

### **Day 13: Charts & Order Form**

**Morning (4 hours): Price Chart**

- [ ] Create `components/PriceChart.tsx`
  ```typescript
  'use client';
  
  import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
  
  interface PricePoint {
    timestamp: string;
    price: number;
  }
  
  export function PriceChart({ data, defaultPrice }: { data: PricePoint[]; defaultPrice: number }) {
    // If no trades, show flat line at default price
    const chartData = data.length > 0 ? data : [
      { timestamp: 'Start', price: defaultPrice },
      { timestamp: 'Now', price: defaultPrice },
    ];
    
    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  ```

**Afternoon (4 hours): Order Form**

- [ ] Create `components/OrderForm.tsx`
  ```typescript
  'use client';
  
  import { useState } from 'use';
  import { useAccount, useWriteContract } from 'wagmi';
  import { parseEther } from 'viem';
  
  export function OrderForm({ asset }: { asset: any }) {
    const { address } = useAccount();
    const [orderType, setOrderType] = useState<'BUY' | 'SELL'>('BUY');
    const [quantity, setQuantity] = useState('');
    const [price, setPrice] = useState('');
    
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      
      // Call backend API to create order
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: asset.id,
          type: orderType,
          quantity: parseInt(quantity),
          price: parseFloat(price),
          userAddress: address,
        }),
      });
      
      if (response.ok) {
        alert('Order placed successfully!');
        setQuantity('');
        setPrice('');
      }
    };
    
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-bold mb-4">Place Order</h3>
        
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setOrderType('BUY')}
            className={`flex-1 py-2 rounded ${
              orderType === 'BUY' ? 'bg-green-500 text-white' : 'bg-gray-200'
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => setOrderType('SELL')}
            className={`flex-1 py-2 rounded ${
              orderType === 'SELL' ? 'bg-red-500 text-white' : 'bg-gray-200'
            }`}
          >
            Sell
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <input
            type="number"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full p-2 border rounded mb-4"
            required
          />
          
          <input
            type="number"
            step="0.01"
            placeholder="Price (TRG)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full p-2 border rounded mb-4"
            required
          />
          
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
          >
            Place {orderType} Order
          </button>
        </form>
      </div>
    );
  }
  ```

**Deliverables:**
- ✅ Price chart ✅
- ✅ Order form ✅

**Time:** 8 hours

---

### **Day 14: Portfolio Page**

**Morning (4 hours): Portfolio Table**

- [ ] Create `app/portfolio/page.tsx`
- [ ] Fetch user holdings from API
- [ ] Display holdings table
- [ ] Add withdraw button

**Afternoon (4 hours): Pie Chart**

- [ ] Create `components/PortfolioPieChart.tsx`
  ```typescript
  'use client';
  
  import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
  
  export function PortfolioPieChart({ holdings }: { holdings: any[] }) {
    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
    
    const data = holdings.map((h, i) => ({
      name: h.symbol,
      value: h.totalValue,
    }));
    
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={(entry) => `${entry.name}: ${entry.value} TRG`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  ```

**Deliverables:**
- ✅ Portfolio page ✅
- ✅ Holdings table ✅
- ✅ Pie chart ✅

**Time:** 8 hours

---

## **PHASE 5: Documentation & Final Audit (Days 15-18)**

---

### **Day 15: Architecture & Setup Documentation**

**Morning (4 hours): ARCHITECTURE.md**

- [ ] Create `docs/ARCHITECTURE.md`

**Afternoon (4 hours): DEPLOYMENT.md**

- [ ] Create `docs/DEPLOYMENT.md` with step-by-step launch guide

**Deliverables:**
- ✅ ARCHITECTURE.md (system diagram + component descriptions) ✅
- ✅ DEPLOYMENT.md (step-by-step launch guide) ✅

**Time:** 8 hours

---

### **Day 16: Contract & API Documentation**

**Morning (4 hours): CONTRACTS.md**

- [ ] Create `docs/CONTRACTS.md` with all contract functions spec'd

**Afternoon (4 hours): API.md**

- [ ] Create `docs/API.md` with all endpoints and examples

**Deliverables:**
- ✅ CONTRACTS.md (all contract functions & events spec'd) ✅
- ✅ API.md (all endpoints with request/response examples) ✅

**Time:** 8 hours

---

### **Day 17: FAQ & README**

**Morning (4 hours): FAQ Page**

- [ ] Create `frontend/app/faq/page.tsx`

**Afternoon (4 hours): Root README**

- [ ] Create root `README.md` (full project overview)

**Deliverables:**
- ✅ FAQ page (interactive) ✅
- ✅ Root README.md (full project overview) ✅

**Time:** 8 hours

---

### **Day 18: Final Audit & Polish**

**Full Day (8-10 hours): Testing & Verification**

- [ ] Manual end-to-end test of entire platform
- [ ] Foundry coverage report (target: 80%+)
- [ ] Backend unit tests with coverage
- [ ] Documentation review and verification
- [ ] Performance benchmarking

**Deliverables:**
- ✅ All manual tests passing ✅
- ✅ 80%+ contract code coverage ✅
- ✅ Documentation reviewed & verified ✅
- ✅ Ready for audit / demo ✅

**Time:** 8-10 hours

---

## **PHASE 5: Integration & Scripts (Days 15-16)**

---

### **Day 15: Deployment & Populate Script**

**Morning (4 hours): Foundry Deployment Script**

- [ ] Create `script/Deploy.s.sol`
  ```solidity
  // SPDX-License-Identifier: MIT
  pragma solidity ^0.8.20;
  
  import "forge-std/Script.sol";
  import "../src/TRG.sol";
  import "../src/ShareToken.sol";
  import "../src/BondToken.sol";
  import "../src/Vault.sol";
  
  contract DeployScript is Script {
      function run() external {
          uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
          vm.startBroadcast(deployerPrivateKey);
          
          // 1. Deploy TRG (4000 units)
          TRG trg = new TRG(4000);
          console.log("TRG deployed at:", address(trg));
          
          // 2. Deploy CLV (100 shares)
          ShareToken clv = new ShareToken("Clove Company", "CLV", 100, address(trg));
          console.log("CLV deployed at:", address(clv));
          
          // 3. Deploy ROO (100 shares)
          ShareToken roo = new ShareToken("Rooibos Limited", "ROO", 100, address(trg));
          console.log("ROO deployed at:", address(roo));
          
          // 4. Deploy GOV bonds
          BondToken gov = new BondToken(address(trg));
          console.log("GOV deployed at:", address(gov));
          
          // 5. Deploy Vault
          Vault vault = new Vault();
          console.log("Vault deployed at:", address(vault));
          
          vm.stopBroadcast();
      }
  }
  ```

- [ ] Deploy to local network
  ```bash
  forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
  ```

**Afternoon (4 hours): Populate Script**

- [ ] Create `script/Populate.s.sol`
  ```solidity
  contract PopulateScript is Script {
      function run() external {
          // Get contract addresses from .env
          address trgAddr = vm.envAddress("TRG_ADDRESS");
          address clvAddr = vm.envAddress("CLV_ADDRESS");
          address rooAddr = vm.envAddress("ROO_ADDRESS");
          address govAddr = vm.envAddress("GOV_ADDRESS");
          
          // Prompt for Aya and Beatriz addresses
          address aya = vm.envAddress("AYA_ADDRESS");
          address beatriz = vm.envAddress("BEATRIZ_ADDRESS");
          
          uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
          vm.startBroadcast(deployerPrivateKey);
          
          TRG trg = TRG(trgAddr);
          ShareToken clv = ShareToken(clvAddr);
          ShareToken roo = ShareToken(rooAddr);
          BondToken gov = BondToken(govAddr);
          
          // Distribute to Aya
          trg.transfer(aya, 200 * 10**18);
          clv.transfer(aya, 10 * 10**18);
          gov.issueBond(aya, 200 * 10**18, 1000); // Bond 1
          gov.issueBond(aya, 200 * 10**18, 1000); // Bond 2
          
          // Distribute to Beatriz
          trg.transfer(beatriz, 150 * 10**18);
          roo.transfer(beatriz, 20 * 10**18);
          for (uint i = 0; i < 5; i++) {
              gov.issueBond(beatriz, 200 * 10**18, 1000);
          }
          
          console.log("Populated successfully!");
          
          vm.stopBroadcast();
      }
  }
  ```

- [ ] Run populate script
  ```bash
  forge script script/Populate.s.sol --rpc-url http://localhost:8545 --broadcast
  ```

**Deliverables:**
- ✅ Deployment script ✅
- ✅ Populate script ✅
- ✅ Contracts deployed ✅
- ✅ Aya & Beatriz funded ✅

**Time:** 8 hours

---

### **Day 16: End-to-End Testing**

**Full Day (8-10 hours):**

Test all user flows:

1. **User Registration**
   - [ ] Connect wallet
   - [ ] Submit legal name
   - [ ] Upload passport photo
   - [ ] Verify database entry

2. **Deposit Flow**
   - [ ] Approve TRG for vault
   - [ ] Deposit TRG to vault
   - [ ] Verify event emitted
   - [ ] Check database updated
   - [ ] UI shows deposit

3. **Create Sell Order (Aya)**
   - [ ] Create sell order: 5 CLV @ 9 TRG
   - [ ] Verify order in database
   - [ ] Appears in order book

4. **Create Buy Order (Beatriz) - Matching**
   - [ ] Create buy order: 3 CLV @ market price
   - [ ] Order matching executes
   - [ ] Balances updated in DB
   - [ ] Trade recorded
   - [ ] Price history updated

5. **Withdraw Flow**
   - [ ] Request withdrawal of TRG
   - [ ] Backend verifies no pending orders
   - [ ] `operateWithdrawal()` called
   - [ ] Balance updated

6. **Bond Scenarios**
   - [ ] View GOV bonds
   - [ ] Create sell order for bond
   - [ ] Transfer bond ownership
   - [ ] (Optional) Test bond repayment

**Deliverables:**
- ✅ All flows tested ✅
- ✅ Bugs fixed ✅
- ✅ Performance acceptable ✅

**Time:** 8-10 hours

---

## **PHASE 6: Documentation (Days 17-18)**

---

### **Day 17: Technical Documentation**

**Morning (4 hours): ARCHITECTURE.md**

- [ ] System overview
- [ ] Component diagram
- [ ] Data flow diagrams
- [ ] Technology stack
- [ ] Smart contract architecture
- [ ] Backend architecture
- [ ] Frontend architecture

**Afternoon (2 hours): API.md**

- [ ] All endpoints documented
- [ ] Request/response examples
- [ ] Error codes
- [ ] Authentication

**Evening (2 hours): CONTRACTS.md**

- [ ] Each contract explained
- [ ] Function signatures
- [ ] Events
- [ ] Usage examples

**Deliverables:**
- ✅ ARCHITECTURE.md ✅
- ✅ API.md ✅
- ✅ CONTRACTS.md ✅

**Time:** 8 hours

---

### **Day 18: Deployment Guide & README**

**Morning (4 hours): DEPLOYMENT.md**

```markdown
# Deployment Guide

## Prerequisites
- Docker
- Node.js 18+
- Foundry
- PostgreSQL

## Step 1: Clone Repository
git clone ...
cd financial-instruments

## Step 2: Start Blockchain Network
cd blockchain
bash start-network.sh

## Step 3: Deploy Smart Contracts
cd ../contracts
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast

## Step 4: Run Populate Script
forge script script/Populate.s.sol --rpc-url http://localhost:8545 --broadcast

## Step 5: Setup Database
cd ../backend
cp .env.example .env
# Edit .env with contract addresses
npx prisma migrate dev

## Step 6: Start Backend
npm run dev

## Step 7: Start Frontend
cd ../frontend
npm run dev

## Step 8: Access Platform
Open http://localhost:3000
```

**Afternoon (4 hours): README.md**

- [ ] Project description
- [ ] Features list
- [ ] Quick start guide
- [ ] Documentation links
- [ ] Screenshots
- [ ] License

**Deliverables:**
- ✅ DEPLOYMENT.md ✅
- ✅ README.md ✅
- ✅ Complete documentation ✅

**Time:** 8 hours

---

## 📊 **Progress Tracking**

### **Daily Standup Template:**

```markdown
## Day X Progress

**Date:** YYYY-MM-DD

### ✅ Completed
- Task 1
- Task 2

### 🚧 In Progress
- Task 3

### ⚠️ Blockers
- Issue description

### 📝 Notes
- Any observations

### ⏰ Time Spent
X hours

### 📅 Tomorrow's Plan
- Task A
- Task B
```

---

## 🎯 **Milestones**

| Milestone | Target Date | Status |
|-----------|-------------|--------|
| **M1:** Smart Contracts Complete | Day 6 | ⬜ |
| **M2:** Backend Complete | Day 10 | ⬜ |
| **M3:** Frontend Complete | Day 14 | ⬜ |
| **M4:** Integration Complete | Day 16 | ⬜ |
| **M5:** Documentation Complete | Day 18 | ⬜ |

---

## 🚨 **Risk Management**

### **High Risk Items:**

| Risk | Impact | Mitigation | Backup Plan |
|------|--------|------------|-------------|
| Order Matching Complexity | High | Write tests first, use TDD | Simplify to basic FIFO |
| Viem Learning Curve | Medium | Read docs thoroughly | Use ethers.js if stuck |
| Bond Contract Logic | High | Break into small functions | Simplify to NFT-like |

---

## 🛠️ **Tools & Resources**

### **Development Tools:**
- **Foundry:** Smart contract development
- **Viem:** TypeScript Ethereum library
- **Prisma:** Database ORM
- **Next.js:** React framework
- **TailwindCSS:** Styling

### **Documentation:**
- Foundry Book: https://book.getfoundry.sh/
- Viem Docs: https://viem.sh/
- Wagmi Docs: https://wagmi.sh/
- OpenZeppelin: https://docs.openzeppelin.com/

### **Learning Resources:**
- CryptoZombies: https://cryptozombies.io/
- Solidity by Example: https://solidity-by-example.org/
- Foundry Tutorial: https://www.youtube.com/watch?v=...

---

## 📝 **Appendix**

### **Environment Variables (.env):**

```bash
# Backend
DATABASE_URL="postgresql://user:password@localhost:5432/financial_instruments"
PLATFORM_PRIVATE_KEY="0x..."
TRG_ADDRESS="0x..."
CLV_ADDRESS="0x..."
ROO_ADDRESS="0x..."
GOV_ADDRESS="0x..."
VAULT_ADDRESS="0x..."
PORT=3001

# Frontend
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### **Git Commit Convention:**

```
feat: Add order matching service
fix: Resolve deposit monitoring bug
docs: Update API documentation
test: Add bond contract tests
refactor: Improve order matching performance
```

---

## ✅ **Definition of Done**

**Feature is complete when:**
- [ ] Code written and works
- [ ] Tests written and passing (Foundry tests for contracts)
- [ ] Documentation updated
- [ ] Deployed and verified
- [ ] Code reviewed

**Project is complete when:**
- [ ] All 5 milestones reached
- [ ] All Foundry tests passing
- [ ] Can deploy from scratch using DEPLOYMENT.md
- [ ] All 4 pages working
- [ ] Populate script works
- [ ] Demo-ready

---

## 🎓 **Success Criteria**

### **Minimum Viable Product (MVP):**
1. ✅ 3-node blockchain running (reuse node-dashboard)
2. ✅ All 4 tokens deployed (TRG, CLV, ROO, GOV)
3. ✅ Vault contract working
4. ✅ Order matching functional
5. ✅ All 4 frontend pages
6. ✅ Wallet connection
7. ✅ Populate script works

### **Stretch Goals:**
- Real-time order updates (WebSockets)
- Mobile responsive
- Dark mode
- Transaction history page
- Multiple order types

---

## 🚀 **Getting Started**

```bash
# Day 1 - Hour 1
mkdir financial-instruments
cd financial-instruments
git init

# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Create structure
mkdir blockchain contracts backend frontend docs scripts

# Initialize Foundry
cd contracts
forge init

# Start learning!
open https://cryptozombies.io/
```

---

**Ready to build?** 💪

Save this as `PROJECT_PLAN.md` and let's go! 🚀