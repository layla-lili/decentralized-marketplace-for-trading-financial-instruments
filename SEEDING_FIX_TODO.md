# IMMEDIATE ACTION ITEMS: Database Seeding Fix

## Priority 1: Fix Database Seeding (ADJUSTMENT NEEDED)

### Location
`/backend/prisma/seed.ts`

### Current Code (WRONG)
```typescript
// Everything gets 1000 of each
const balances: any = [];
for (const user of users) {
  for (const asset of assets) {
    balances.push({
      userId: user.id,
      assetId: asset.id,
      balance: toDecimal("1000"),
      reserved: toDecimal("0"),
    });
  }
}
```

### Required Code (CORRECT)
```typescript
// Distribution per specification
const distribution: Record<string, Record<string, string>> = {
  aya: {
    TRG: "200",
    CLV: "10",
    GOV: "2",
    ROO: "0",
  },
  beatriz: {
    TRG: "150",
    CLV: "0",
    GOV: "5",
    ROO: "20",
  },
};

// Creator keeps remainder
const creator = users[2]; // Assuming users[0]=Aya, users[1]=Beatriz, users[2]=Creator

const balances: any = [];

// Distribute to Aya and Beatriz
for (const username of ["aya", "beatriz"]) {
  const user = users.find((u) =>
    username === "aya"
      ? u.legalName === "Aya Merchant"
      : u.legalName === "Beatriz Silva"
  );
  if (!user) continue;

  for (const asset of assets) {
    const amount = distribution[username][asset.symbol] || "0";
    balances.push({
      userId: user.id,
      assetId: asset.id,
      balance: toDecimal(amount),
      reserved: toDecimal("0"),
    });
  }
}

// Creator gets remainder
const totalSupply: Record<string, number> = {
  TRG: 4000,
  CLV: 100,
  ROO: 100,
  GOV: 20,
};

for (const asset of assets) {
  let remaining = totalSupply[asset.symbol];
  
  // Subtract Aya's and Beatriz's amounts
  for (const username of ["aya", "beatriz"]) {
    remaining -= parseInt(distribution[username][asset.symbol] || "0", 10);
  }

  balances.push({
    userId: creator.id,
    assetId: asset.id,
    balance: toDecimal(remaining.toString()),
    reserved: toDecimal("0"),
  });
}
```

### Calculation Result
```
After seeding, balances should be:

Aya:
  - TRG: 200 ✓
  - CLV: 10 ✓
  - GOV: 2 ✓
  - ROO: 0 ✓

Beatriz:
  - TRG: 150 ✓
  - CLV: 0 ✓
  - GOV: 5 ✓
  - ROO: 20 ✓

Creator (issuer):
  - TRG: 4000 - 200 - 150 = 3650 ✓
  - CLV: 100 - 10 - 0 = 90 ✓
  - GOV: 20 - 2 - 5 = 13 ✓
  - ROO: 100 - 0 - 20 = 80 ✓
```

---

## Priority 2: Update Tests to Match New Amounts

### Current Test Issue
Tests use `1000` for all users:
```typescript
// This will fail after seeding change:
expect(aya.balance).toBe("1000"); // Wrong! Will be "200"
```

### TODO (After seeding fix)
1. Run tests to identify failures
2. Update expected values in test files:
   - `tests/unit/*.test.ts` - Update balance expectations
   - `tests/integration/*.test.ts` - Update order amounts
   - `tests/api/*.test.ts` - Use realistic amounts

### Test Commands
```bash
# After seeding fix:
npm run prisma:reset    # Reset database to seeded state
npm test                # Run tests (will show failures)
# Fix failing expectations
npm test                # Verify all pass
```

---

## Priority 3: Verify Order Matching Still Works

### Test Scenario (Use Updated Amounts)
```
Initial State (after fix):
  Aya: 200 TRG, 10 CLV, 2 GOV
  Beatriz: 150 TRG, 20 ROO, 5 GOV

Test: Aya buys 5 CLV @ $10
  - Order: BUY 5 CLV @ $10
  - Reserve: 50 TRG (5 × $10)
  - Aya: (Available: 150 TRG, Reserved: 50 TRG), 10 CLV

If Beatriz can sell 5 CLV @ $10:
  - Match succeeds
  - Settlement: Trade @ $10
  - Result: Aya (200 TRG, 15 CLV), Beatriz (150 TRG + 50 = 200, 15 ROO, 5 GOV)
```

### Manual curl Test (After Fix)
```bash
# Register users
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"address":"0xaya123","legalName":"Aya Merchant"}'

curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"address":"0xbeatriz456","legalName":"Beatriz Silva"}'

# Check balances before orders
curl http://localhost:3000/api/users/0xaya123/balances

# Create order
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userAddress":"0xaya123",
    "assetSymbol":"CLV",
    "type":"BUY",
    "quantity":5,
    "price":10
  }'
```

---

## Implementation Checklist

### Step 1: Read Current Seed File
- [ ] Open `backend/prisma/seed.ts`
- [ ] Understand current structure
- [ ] Verify user names match: "Aya Merchant", "Beatriz Silva"
- [ ] Check asset order: TRG, CLV, ROO, GOV

### Step 2: Backup (Optional)
```bash
cp backend/prisma/seed.ts backend/prisma/seed.ts.backup
```

### Step 3: Update Seed File
- [ ] Replace distribution logic with spec amounts
- [ ] Verify calculation logic
- [ ] Test seed logic locally

### Step 4: Reset Database
```bash
cd backend
npm run prisma:reset
npm run prisma:seed
```

### Step 5: Verify Database State
```bash
# Check database directly
docker exec -it financial-instruments-db-1 psql -U postgres -d financial_db -c \
  "SELECT u.legal_name, a.symbol, pb.balance FROM users u 
   JOIN platform_balances pb ON u.id = pb.user_id 
   JOIN assets a ON pb.asset_id = a.id 
   ORDER BY u.legal_name, a.symbol;"
```

Expected output:
```
legal_name    | symbol | balance
--------------+--------+--------
Aya Merchant  |   TRG  |   200
Aya Merchant  |   CLV  |    10
Aya Merchant  |   GOV  |     2
Aya Merchant  |   ROO  |     0
Beatriz Silva |   TRG  |   150
Beatriz Silva |   CLV  |     0
Beatriz Silva |   GOV  |     5
Beatriz Silva |   ROO  |    20
Creator       |   TRG  |  3650
Creator       |   CLV  |    90
Creator       |   GOV  |    13
Creator       |   ROO  |    80
```

### Step 6: Run Tests
```bash
npm test
```

### Step 7: Update Failing Tests
- [ ] Identify tests expecting "1000"
- [ ] Update expectations to use actual amounts
- [ ] Re-run until all pass

### Step 8: Verify Manual TEST 1
```bash
npm run dev  # Start backend
# Run manual test with new amounts
# Aya: BUY 5 CLV @ $10 (reserves 50 TRG)
# Beatriz: SELL 5 CLV @ $10 (reserves 5 CLV)
```

### Step 9: Document Change
- [ ] Create file: `SEEDING_FIX_APPLIED.md`
- [ ] Note date and changes made
- [ ] Link from PROJECT_TASKS_AND_STATUS.md

---

## Timeline & Effort

| Task | Effort | Time |
|------|--------|------|
| Update seed.ts | 30 min | Now |
| Reset DB & seed | 5 min | Now |
| Verify DB state | 10 min | Now |
| Update tests | 30 min | Now |
| Run all tests | 5 min | Now |
| Verify manual test | 10 min | Now |
| **Total** | **90 min** | **1-2 hours** |

---

## After Fix Complete

### Impact Summary
✅ **Positive:**
- Database matches specification exactly
- Tests use realistic amounts
- Foundation solid for STEP 6 (smart contracts)
- Portfolio will show realistic distributions
- Frontend will work with spec compliance

⚠️ **Temporary Disruption:**
- Some tests may fail initially (expect ~6-8)
- Quick fix: update expectations
- One-time cost, permanent benefit

### Next Steps After Fix
1. Resume STEP 9 frontend development
2. Start STEP 6 smart contract deployment (parallel)
3. All infrastructure now spec-compliant

---

## Rollback Instructions (If Needed)

If anything goes wrong:
```bash
# Restore from backup
cp backend/prisma/seed.ts.backup backend/prisma/seed.ts

# Reset to old state
npm run prisma:reset
npm run prisma:seed

# Restore test files
git checkout tests/

# Verify
npm test
```

---

## Code Review Checklist

Before applying fix:
- [ ] Confirm user names in database: "Aya Merchant", "Beatriz Silva"
- [ ] Confirm asset symbols: TRG, CLV, ROO, GOV (in this order)
- [ ] Verify distribution numbers match spec:
  - Aya: 200 TRG, 10 CLV, 2 GOV, 0 ROO
  - Beatriz: 150 TRG, 0 CLV, 5 GOV, 20 ROO
- [ ] Verify totals match:
  - TRG: 4000 total
  - CLV: 100 total
  - ROO: 100 total
  - GOV: 20 total

---

## Notes for Future

When smart contracts deployed in STEP 6:
- Update seed to pull amounts from deployed contracts
- Could automate populating script
- Consider storing distribution in contract, mirror in DB

