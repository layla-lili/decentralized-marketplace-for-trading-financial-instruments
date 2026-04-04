# Smart Contracts Development Plan

## Overview

**Current Status:** Smart contracts NOT YET WRITTEN (0%)

**Important Note:** The `/smart-contracts/contracts/MintableERC20.sol` file exists ONLY for testing ERC20 on node-dashboard. It is NOT part of the project. All project smart contracts must be written from scratch with proper security considerations.

**Timeline:** 2-3 weeks

**Priority:** CRITICAL PATH (blocks vault, integration, deposits/withdrawals)

---

## Contracts to Write (5 Total)

### 1. TRG Contract (Stablecoin) - PRIORITY 1

**Specification:**
- Standard ERC20 implementation
- Initial supply: 4000 units
- Creator as owner
- Can mint (issue) new units
- Can burn (remove) units
- Access control: only owner can mint/burn

**Functions:**
```solidity
// Inherits from OpenZeppelin ERC20
function mint(address to, uint256 amount) external onlyOwner
function burn(uint256 amount) external
function burnFrom(address account, uint256 amount) external
```

**Testing Requirements:**
- [ ] Initial supply correct (4000)
- [ ] Mint increases owner balance
- [ ] Burn decreases owner balance
- [ ] Only owner can mint
- [ ] Non-owner cannot mint
- [ ] Balance transfers work
- [ ] Allowance/approve works

**Security Considerations:**
- Use OpenZeppelin ERC20 (battle-tested)
- Proper access control (onlyOwner)
- Check for overflow/underflow (Solidity 0.8.20 handles this)

---

### 2. CLV Contract (Shares - Clove Company) - PRIORITY 2

**Specification:**
- ERC20 fungible token
- Initial supply: 100 units
- Creator as owner
- Dividend support: issuer can deposit TRG → holders withdraw proportionally
- One-time dividend payouts

**Key Mechanism - Dividend Distribution:**
```
1. Issuer calls depositDividend(100 TRG)
   → 100 TRG locked by contract

2. Each holder can call claimDividend()
   → Gets: (100 TRG * holdings / total_supply)

Example:
  - Aya holds 10 CLV out of 100 total
  - Aya can claim: 100 TRG * (10/100) = 10 TRG
  - Beatriz holds 0, cannot claim
```

**Functions:**
```solidity
// ERC20 standard functions
// Dividend functions:
function depositDividend() external payable  // Accept TRG payment
function claimDividend(uint256 dividendId) external
function getDividend(uint256 dividendId) public view returns (uint256 amount, bool claimed)
function trackHolderDividends(address holder) public view returns (uint256[] memory)
```

**Testing Requirements:**
- [ ] Initial supply: 100
- [ ] Dividend deposited correctly
- [ ] Holder can claim proportional amount
- [ ] Holder cannot claim twice
- [ ] Balance changes affect future dividend claims
- [ ] Multiple dividends supported

**Security Considerations:**
- Prevent double-claiming (use mapping)
- Handle fractions correctly (consider using smallest units)
- Verify depositor is contract owner

---

### 3. ROO Contract (Shares - Rooibos Limited) - PRIORITY 2

**Specification:**
- Identical to CLV contract
- Initial supply: 100 units
- Separate contract (for independence)

**Functions:** Same as CLV

**Testing Requirements:** Same as CLV

**Note:** Could refactor to abstract base class, but for clarity keep separate for now.

---

### 4. GOV Contract (Bonds - Government Bonds) - PRIORITY 3 (COMPLEX)

**Specification:**
- Custom contract (NOT standard ERC20)
- 20 bonds initially
- Each bond:
  - Unique serial number (1-20)
  - Principal: 200 TRG each
  - Interest rate: 10%
  - Issuance date: when created
  - Maturity date: 1 year from issuance
  - Current owner: initially issuer, can transfer
  - Repayment status: pending/repaid

**Key Mechanism - Bond Lifecycle:**
```
1. Creation: 20 bonds with serials 1-20, issued by contract creator
   - Principal: 200 TRG each
   - Interest: 10% (20 TRG per bond)
   - Total obligation: 20 bonds × (200 + 20) = 4400 TRG

2. Holding: Owners can hold bonds, receive ownership transfers

3. Maturity: After 1 year, bond can be redeemed
   - Owner calls redeemBond(serialNumber)
   - Receives: 200 TRG principal + 20 TRG interest = 220 TRG
   - Bond marked as repaid

4. Transfer: Owner can transfer bond to another address
   - New owner can then redeem at maturity
```

**Functions:**
```solidity
// Bond creation (issuer only)
function createBonds(uint256 count) external onlyIssuer

// Bond queries
function getBond(uint256 serialNumber) external view returns (Bond)
function getBondsByOwner(address owner) external view returns (uint256[])
function isBondMature(uint256 serialNumber) external view returns (bool)
function getPendingBonds(address owner) external view returns (uint256[])

// Bond operations
function transferBond(uint256 serialNumber, address to) external
function redeemBond(uint256 serialNumber) external  // Pay principal + interest

// Issuer operations
function depositInterestReserve(uint256 amount) external  // Issuer funds interest
```

**Data Structure:**
```solidity
struct Bond {
  uint256 serialNumber;
  uint256 principal;        // 200 TRG
  uint256 interestRate;     // 10% = 10 in basis points
  uint256 issuanceDate;
  uint256 maturityDate;     // issuanceDate + 1 year
  address currentOwner;
  bool isRepaid;
}
```

**Testing Requirements:**
- [ ] 20 bonds created with correct serial numbers
- [ ] Principal correct (200 TRG each)
- [ ] Interest rate correct (10%)
- [ ] Issuance/maturity dates correct (1 year apart)
- [ ] Owner tracking correct
- [ ] Bond cannot be redeemed before maturity
- [ ] Bond redeems correct amount (principal + interest)
- [ ] Transfer changes ownership
- [ ] Redeemed bond cannot be redeemed again
- [ ] Query functions return correct data

**Security Considerations:**
- Use timestamp for maturity (block.timestamp + 365 days)
- Prevent reentrancy on redemption
- Verify issuer has reserved interest amount
- Check serial number bounds (1-20)
- Handle time zone carefully (use Unix timestamps)

---

### 5. Vault Contract (Asset Custody) - PRIORITY 4

**Specification:**
- Hold all user assets (TRG, CLV, ROO, GOV)
- Only platform can authorize withdrawals
- Verify user has no pending orders before withdrawing
- Multi-signature ready (for future)

**Key Mechanism:**
```
1. User deposits assets from their wallet
   → Contract receives asset tokens
   → User address recorded

2. Platform calls operateWithdrawal(user, asset, amount)
   → Check user has no pending orders
   → Send asset to user wallet
   → Backend updates database

3. Multi-sig future:
   → Add multi-signature approval layer
   → For now: platform issuer only
```

**Functions:**
```solidity
// Receive assets (called after user approves token transfer)
function depositAsset(address assetAddress, uint256 amount) external
function withdrawAsset(address assetAddress, uint256 amount) external  // User can withdraw

// Platform operations (only issuer)
function operateWithdrawal(address user, address asset, uint256 amount) external onlyIssuer

// Balance tracking
function getBalance(address user, address asset) external view returns (uint256)
function getAllBalances(address user) external view returns (UserBalances)

// Multi-sig ready (future)
function proposeWithdrawal(address user, address asset, uint256 amount) external onlySignatory
function approveWithdrawal(uint256 proposalId) external onlySignatory
function executeWithdrawal(uint256 proposalId) external
```

**Testing Requirements:**
- [ ] Asset deposit works
- [ ] Balance tracked correctly
- [ ] User can withdraw own assets
- [ ] Platform can authorize withdrawal
- [ ] Withdrawal sends to correct address
- [ ] Amount verification correct
- [ ] Asset address validation

**Security Considerations:**
- Prevent reentrancy (use checks-effects-interactions)
- Verify asset addresses (whitelist)
- Check balance before withdrawal
- Access control: onlyIssuer for platform operations
- Handle multiple asset types

---

## Development Phases

### Phase 1: Setup & TRG (Days 1-3)

**Day 1: Setup**
- [ ] Review Solidity 0.8.20 features
- [ ] Setup project structure in `/smart-contracts/contracts/`
- [ ] Import OpenZeppelin (ERC20, Ownable, AccessControl)
- [ ] Create foundry test templates

**Day 2: TRG Contract**
- [ ] Write TRG.sol (stablecoin)
- [ ] Write comprehensive tests
- [ ] Verify all tests pass
- [ ] Code review checklist

**Day 3: CLV & ROO (Simpler, Similar)**
- [ ] Write CLV.sol (shares + dividends)
- [ ] Write CLV tests
- [ ] Write ROO.sol (copy of CLV)
- [ ] Write ROO tests

### Phase 2: GOV Contract (Days 4-7) - COMPLEX

**Days 4-5: GOV Design**
- [ ] Design bond data structure
- [ ] Plan lifecycle: creation → holding → redemption
- [ ] Design serialization strategy
- [ ] Write GOV.sol skeleton with all functions

**Days 6-7: GOV Testing & Refinement**
- [ ] Write comprehensive GOV tests
- [ ] Test edge cases (maturity, redemption, transfer)
- [ ] Test time handling (use vm.warp in Foundry)
- [ ] Security audit checklist

### Phase 3: Vault Contract (Days 8-10)

**Days 8-9: Vault Design & Development**
- [ ] Write Vault.sol with deposit/withdraw/operateWithdrawal
- [ ] Multi-signature architecture (design for future)
- [ ] Write comprehensive tests

**Day 10: Integration Testing**
- [ ] Test Vault with all asset types (TRG, CLV, ROO, GOV)
- [ ] Cross-contract interaction tests
- [ ] Full circulation test (deposit → hold → withdraw)

### Phase 4: Deployment & Integration (Days 11-14)

**Days 11-12: Deployment**
- [ ] Deploy TRG to node-dashboard
- [ ] Deploy CLV to node-dashboard
- [ ] Deploy ROO to node-dashboard
- [ ] Deploy GOV to node-dashboard
- [ ] Deploy Vault to node-dashboard
- [ ] Store addresses in database

**Days 13-14: Backend Integration**
- [ ] Implement Viem PublicClient for contract reads
- [ ] Test reading balances from contracts
- [ ] Verify initial distributions match database
- [ ] Create contract address configuration

---

## Testing Strategy

### For Each Contract: 3 Tiers

**Tier 1: Unit Tests** (Foundry)
```solidity
// Basic functionality
function testMint() external
function testBurn() external
function testTransfer() external
function testApprovance() external
```

**Tier 2: Integration Tests** (Foundry)
```solidity
// Multiple operations
function testMintAndTransfer() external
function testBurnAfterTransfer() external
function testDividendFlow() external
```

**Tier 3: End-to-End Tests** (Foundry + node-dashboard)
```
deploy to blockchain → test actual chain interaction
```

### Target Coverage: 95%+ per contract

### Use Foundry:
```bash
forge test  # Run all tests
forge test --match testMint  # Specific test
forge coverage  # Coverage report
```

---

## Security Checklist

Before deployment, verify:

- [ ] No reentrancy vulnerabilities
- [ ] Proper access control on all sensitive functions
- [ ] Checks-effects-interactions pattern followed
- [ ] Overflow/underflow prevented (Solidity 0.8.20)
- [ ] No uninitialized variables
- [ ] All state transitions correct
- [ ] Events emitted for state changes
- [ ] Edge cases handled (zero amounts, already claimed, etc.)
- [ ] Admin functions (if any) properly guarded
- [ ] Time-dependent logic uses block.timestamp correctly
- [ ] No hardcoded addresses (parameterize)

---

## Foundry Cheat Codes for Testing

```solidity
// Time manipulation
vm.warp(block.timestamp + 365 days);  // Advance 1 year

// Pranking (change caller)
vm.prank(user);
vault.deposit(100);  // Deposit as user, not deployer

// Expect reverts
vm.expectRevert("Insufficient balance");
token.burn(1000000);

// Event verification
vm.expectEmit(true, true, false, true);
emit Transfer(from, to, amount);
```

---

## Deployment to node-dashboard

```bash
# From smart-contracts directory

# Deploy TRG
forge create contracts/TRG.sol:TRG \
  --rpc-url http://127.0.0.1:8545 \
  --private-key $PRIVATE_KEY

# Repeat for CLV, ROO, GOV, Vault
# Save addresses in .env or config
```

---

## Success Criteria

### Development Complete When:
- ✅ All 5 contracts written
- ✅ All unit tests passing (95%+ coverage)
- ✅ All integration tests passing
- ✅ Security checklist completed
- ✅ Code reviewed for best practices

### Integration Complete When:
- ✅ Contracts deployed to blockchain
- ✅ Initial distributions populated
- ✅ Viem integration working
- ✅ Backend can read contract balances
- ✅ Manual end-to-end test successful:
  1. User deposits to vault
  2. Balance updated on blockchain
  3. Backend detects and syncs to database

---

## Estimated Effort Breakdown

| Task | Effort | Timeline |
|------|--------|----------|
| **TRG** (simple ERC20) | 2 days | Days 1-2 |
| **CLV** (ERC20 + dividends) | 2 days | Days 3-4 |
| **ROO** (copy of CLV) | 1 day | Day 5 |
| **GOV** (bonds, complex) | 4 days | Days 6-9 |
| **Vault** (asset custody) | 2 days | Days 10-11 |
| **Testing** (all 5) | 2 days | Days 12-13 |
| **Deployment & integration** | 2 days | Days 14-15 |
| **Buffer** | 1 day | Day 16 |
| **TOTAL** | 16 days | **~3 weeks** |

---

## Next Steps

### Immediate Actions:
1. [ ] Create contracts directory structure
2. [ ] Setup Foundry test templates
3. [ ] Import OpenZeppelin contracts
4. [ ] Start with TRG contract (simplest)

### Review Before Starting:
- [ ] Solidity 0.8.20 features
- [ ] OpenZeppelin best practices
- [ ] Foundry testing docs
- [ ] Gas optimization tips

### During Development:
- [ ] Commit frequently (after each contract)
- [ ] Run tests before each commit
- [ ] Document design decisions
- [ ] Note security considerations

### Before Deployment:
- [ ] Full security audit (checklist above)
- [ ] Gas optimization pass
- [ ] Code review with peer
- [ ] Testnet deployment first (if available)

---

## Knowledge Requirements

To implement this plan, you should be comfortable with:
- ✅ Solidity syntax and features
- ✅ ERC20 token standard
- ✅ State management and lifecycle
- ✅ Access control patterns (onlyOwner, etc.)
- ✅ Foundry testing framework
- ✅ Block timestamp and time manipulation

If any of these are gaps, recommend reviewing:
- Solidity docs: https://docs.soliditylang.org/
- OpenZeppelin contracts: https://github.com/OpenZeppelin/openzeppelin-contracts
- Foundry book: https://book.getfoundry.sh/

---

## Questions & Decisions

Before starting, answer:

1. **Dividend Implementation in CLV/ROO:**
   - [ ] One-time payouts per bond? Or recurring?
   - [ ] How to handle fractional amounts?

2. **GOV Bond Redemption:**
   - [ ] Who covers the interest cost?
   - [ ] Is interest pre-funded or on-demand?

3. **Vault Multi-Signature:**
   - [ ] How many signers?
   - [ ] How many signatures required?

4. **Initial Distributions:**
   - [ ] All minted to creator first?
   - [ ] Then transferred to Aya/Beatriz?

---

## Success Measurement

**Week 1:** TRG, CLV, ROO contracts complete + tested
**Week 2:** GOV, Vault contracts complete + all tests passing
**Week 3:** Deployed to blockchain + backend integration done

**Definition of Done:**
- ✅ All 5 contracts deployed
- ✅ 95%+ test coverage
- ✅ Zero security issues (audit checklist passed)
- ✅ Backend can read balances
- ✅ Manual end-to-end test successful
