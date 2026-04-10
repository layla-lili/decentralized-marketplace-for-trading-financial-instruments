// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/TRG.sol";
import "../src/CLV.sol";

contract DeployCLV is Script {
    // Test addresses
    address constant AYA = 0x0000000000000000000000000000000000000001;
    address constant BEATRIZ = 0x0000000000000000000000000000000000000002;
    address constant CREATOR = 0x0000000000000000000000000000000000000003;
    
    // Dividend amounts
    uint256 constant AYA_CLV = 40e18;        // 40 CLV
    uint256 constant BEATRIZ_CLV = 35e18;   // 35 CLV
    uint256 constant CREATOR_CLV = 25e18;   // 25 CLV
    uint256 constant INITIAL_CLV_SUPPLY = 100e18;

    // Dividend pool
    uint256 constant DIVIDEND_POOL = 10000e18; // 10000 TRG to distribute

    function run() external {
        vm.startBroadcast();

        // ============ STEP 1: Deploy TRG ============
        console.log("=== STEP 1: Deploy TRG ===");
        TRG trg = new TRG(0);
        console.log("TRG deployed at:", address(trg));

        // Mint TRG for dividend pool
        trg.mint(msg.sender, DIVIDEND_POOL);
        console.log("Minted", DIVIDEND_POOL / 1e18, "TRG for dividend pool");

        // ============ STEP 2: Deploy CLV ============
        console.log("\n=== STEP 2: Deploy CLV ===");
        CLV clv = new CLV(address(trg), INITIAL_CLV_SUPPLY);
        console.log("CLV deployed at:", address(clv));
        console.log("CLV TRG reference set to:", address(clv.trgToken()));

        // ============ STEP 3: Distribute CLV Shares ============
        console.log("\n=== STEP 3: Distribute CLV Shares ===");
        console.log("Deployer has:", clv.balanceOf(msg.sender) / 1e18, "CLV");

        clv.transfer(AYA, AYA_CLV);
        console.log("Transferred", AYA_CLV / 1e18, "CLV to Aya");
        console.log("  Aya balance:", clv.balanceOf(AYA) / 1e18, "CLV");

        clv.transfer(BEATRIZ, BEATRIZ_CLV);
        console.log("Transferred", BEATRIZ_CLV / 1e18, "CLV to Beatriz");
        console.log("  Beatriz balance:", clv.balanceOf(BEATRIZ) / 1e18, "CLV");

        clv.transfer(CREATOR, CREATOR_CLV);
        console.log("Transferred", CREATOR_CLV / 1e18, "CLV to Creator");
        console.log("  Creator balance:", clv.balanceOf(CREATOR) / 1e18, "CLV");

        console.log("Deployer remaining:", clv.balanceOf(msg.sender) / 1e18, "CLV");

        uint256 totalSupply = clv.totalSupply();
        console.log("Total CLV supply:", totalSupply / 1e18);

        // ============ STEP 4: Deposit Dividend Pool ============
        console.log("\n=== STEP 4: Deposit Dividend Pool ===");
        console.log("Deployer TRG balance:", trg.balanceOf(msg.sender) / 1e18);

        // Approve CLV to transfer TRG from deployer
        trg.approve(address(clv), DIVIDEND_POOL);
        console.log("Approved CLV to spend", DIVIDEND_POOL / 1e18, "TRG");

        clv.depositDividendPool(DIVIDEND_POOL);
        console.log("Deposited", DIVIDEND_POOL / 1e18, "TRG into dividend pool");
        console.log("Dividend pool amount:", clv.dividendPool() / 1e18, "TRG");

        // ============ STEP 5: Calculate Expected Dividends ============
        console.log("\n=== STEP 5: Expected Dividend Distributions ===");

        uint256 ayaDividend = clv.getDividendOwed(AYA);
        uint256 beatrizDividend = clv.getDividendOwed(BEATRIZ);
        uint256 creatorDividend = clv.getDividendOwed(CREATOR);

        console.log("Aya (%40 shareholder):");
        console.log("  Share:", clv.balanceOf(AYA) / 1e18, "CLV out of", totalSupply / 1e18);
        console.log("  Expected dividend:", ayaDividend / 1e18, "TRG");

        console.log("Beatriz (%35 shareholder):");
        console.log("  Share:", clv.balanceOf(BEATRIZ) / 1e18, "CLV out of", totalSupply / 1e18);
        console.log("  Expected dividend:", beatrizDividend / 1e18, "TRG");

        console.log("Creator (%25 shareholder):");
        console.log("  Share:", clv.balanceOf(CREATOR) / 1e18, "CLV out of", totalSupply / 1e18);
        console.log("  Expected dividend:", creatorDividend / 1e18, "TRG");

        uint256 totalDistributed = ayaDividend + beatrizDividend + creatorDividend;
        console.log("Total to be distributed:", totalDistributed / 1e18, "TRG");

        // ============ STEP 6: Verify Dividend Calculations ============
        console.log("\n=== STEP 6: Dividend Calculation Details ===");
        console.log("Formula: (userCLV * dividendPool) / totalCLV");
        console.log("Example for Aya:");
        console.log("  (40 * 10000) / 100 = 4000 TRG");
        console.log("Actual calculation:", ayaDividend / 1e18, "TRG");

        // ============ STEP 7: Show Withdrawal Flow ============
        console.log("\n=== STEP 7: Ready for Dividend Withdrawal ===");
        console.log("Each shareholder can now call withdrawDividend()");
        console.log("Before withdrawal:");
        console.log("  Aya TRG balance:", trg.balanceOf(AYA) / 1e18);
        console.log("  Beatriz TRG balance:", trg.balanceOf(BEATRIZ) / 1e18);
        console.log("  Creator TRG balance:", trg.balanceOf(CREATOR) / 1e18);

        vm.stopBroadcast();

        console.log("\n=== DEPLOYMENT SUMMARY ===");
        console.log("TRG Contract:", address(trg));
        console.log("CLV Contract:", address(clv));
        console.log("Dividend Pool Size:", DIVIDEND_POOL / 1e18, "TRG");
        console.log("\nTo test dividend withdrawal, run:");
        console.log("  DeployCLVAndWithdraw.s.sol");
    }
}

/**
 * @title DeployCLVAndWithdraw
 * @dev Deploy CLV and execute full dividend flow including withdrawals
 */
contract DeployCLVAndWithdraw is Script {
    // Test addresses
    address constant AYA = 0x0000000000000000000000000000000000000001;
    address constant BEATRIZ = 0x0000000000000000000000000000000000000002;
    address constant CREATOR = 0x0000000000000000000000000000000000000003;

    uint256 constant AYA_CLV = 40e18;
    uint256 constant BEATRIZ_CLV = 35e18;
    uint256 constant CREATOR_CLV = 25e18;
    uint256 constant INITIAL_CLV_SUPPLY = 100e18;
    uint256 constant DIVIDEND_POOL = 10000e18;

    function run() external {
        vm.startBroadcast();

        // Deploy
        TRG trg = new TRG(0);
        trg.mint(msg.sender, DIVIDEND_POOL);

        CLV clv = new CLV(address(trg), INITIAL_CLV_SUPPLY);

        // Distribute CLV
        clv.transfer(AYA, AYA_CLV);
        clv.transfer(BEATRIZ, BEATRIZ_CLV);
        clv.transfer(CREATOR, CREATOR_CLV);

        // Deposit dividend
        trg.approve(address(clv), DIVIDEND_POOL);
        clv.depositDividendPool(DIVIDEND_POOL);

        console.log("=== BEFORE WITHDRAWAL ===");
        console.log("Dividend Pool:", clv.dividendPool() / 1e18, "TRG");
        console.log("Aya dividend owed:", clv.getDividendOwed(AYA) / 1e18, "TRG");
        console.log("Beatriz dividend owed:", clv.getDividendOwed(BEATRIZ) / 1e18, "TRG");
        console.log("Creator dividend owed:", clv.getDividendOwed(CREATOR) / 1e18, "TRG");

        // Simulate withdrawals by changing msg.sender context
        // (In real flow, each shareholder would call withdrawDividend())

        // Aya withdraws - simulate by pranking
        vm.prank(AYA);
        clv.withdrawDividend();
        console.log("\nAya withdrew dividend");
        console.log("Aya TRG balance:", trg.balanceOf(AYA) / 1e18);
        console.log("Aya hasWithdrawn:", clv.hasWithdrawn(AYA));

        // Beatriz withdraws
        vm.prank(BEATRIZ);
        clv.withdrawDividend();
        console.log("\nBeatriz withdrew dividend");
        console.log("Beatriz TRG balance:", trg.balanceOf(BEATRIZ) / 1e18);
        console.log("Beatriz hasWithdrawn:", clv.hasWithdrawn(BEATRIZ));

        // Creator withdraws
        vm.prank(CREATOR);
        clv.withdrawDividend();
        console.log("\nCreator withdrew dividend");
        console.log("Creator TRG balance:", trg.balanceOf(CREATOR) / 1e18);
        console.log("Creator hasWithdrawn:", clv.hasWithdrawn(CREATOR));

        console.log("\n=== AFTER WITHDRAWAL ===");
        console.log("Total TRG distributed:", 
            (trg.balanceOf(AYA) + trg.balanceOf(BEATRIZ) + trg.balanceOf(CREATOR)) / 1e18, 
            "TRG");
        console.log("Remaining in contract:", trg.balanceOf(address(clv)) / 1e18, "TRG");

        // Verify all got their correct share
        uint256 expectedAya = (40e18 * DIVIDEND_POOL) / INITIAL_CLV_SUPPLY;
        uint256 expectedBeatriz = (35e18 * DIVIDEND_POOL) / INITIAL_CLV_SUPPLY;
        uint256 expectedCreator = (25e18 * DIVIDEND_POOL) / INITIAL_CLV_SUPPLY;

        console.log("\n=== VERIFICATION ===");
        console.log("Aya got:", trg.balanceOf(AYA) / 1e18, "TRG, expected:", expectedAya / 1e18);
        console.log("Beatriz got:", trg.balanceOf(BEATRIZ) / 1e18, "TRG, expected:", expectedBeatriz / 1e18);
        console.log("Creator got:", trg.balanceOf(CREATOR) / 1e18, "TRG, expected:", expectedCreator / 1e18);

        vm.stopBroadcast();
    }
}

/**
 * @title TestDividendRoundingEdgeCase
 * @dev Test with odd numbers to verify rounding precision
 */
contract TestDividendRoundingEdgeCase is Script {
    address constant USER1 = 0x0000000000000000000000000000000000000001;
    address constant USER2 = 0x0000000000000000000000000000000000000002;
    address constant USER3 = 0x0000000000000000000000000000000000000003;

    function run() external {
        vm.startBroadcast();

        console.log("=== TESTING ROUNDING PRECISION ===");

        TRG trg = new TRG(0);
        trg.mint(msg.sender, 3333e18);  // Odd number for dividend

        CLV clv = new CLV(address(trg), 0);

        // Mint odd number of shares
        clv.mint(USER1, 37e18);   // User1: 37 shares
        clv.mint(USER2, 23e18);   // User2: 23 shares
        clv.mint(USER3, 40e18);   // User3: 40 shares
        // Total: 100 shares

        uint256 totalSupply = clv.totalSupply();
        console.log("Total CLV:", totalSupply / 1e18);

        // Deposit odd dividend
        uint256 dividendAmount = 3333e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);

        console.log("Dividend pool:", clv.dividendPool() / 1e18, "TRG");

        // Calculate expected
        uint256 owed1 = clv.getDividendOwed(USER1);
        uint256 owed2 = clv.getDividendOwed(USER2);
        uint256 owed3 = clv.getDividendOwed(USER3);

        console.log("\nExpected dividends:");
        console.log("User1 (37%% of 3333):", owed1 / 1e18, "TRG");
        console.log("User2 (23%% of 3333):", owed2 / 1e18, "TRG");
        console.log("User3 (40%% of 3333):", owed3 / 1e18, "TRG");
        console.log("Total:", (owed1 + owed2 + owed3) / 1e18, "TRG");
        console.log("Available:", dividendAmount / 1e18, "TRG");
        console.log("Remainder:", (dividendAmount - (owed1 + owed2 + owed3)) / 1e18, "TRG");

        console.log("\n=== WITHDRAWAL PRECISION TEST ===");

        // Withdraw all
        vm.prank(USER1);
        clv.withdrawDividend();

        vm.prank(USER2);
        clv.withdrawDividend();

        vm.prank(USER3);
        clv.withdrawDividend();

        console.log("User1 received:", trg.balanceOf(USER1) / 1e18, "TRG");
        console.log("User2 received:", trg.balanceOf(USER2) / 1e18, "TRG");
        console.log("User3 received:", trg.balanceOf(USER3) / 1e18, "TRG");

        uint256 actualTotal = trg.balanceOf(USER1) + trg.balanceOf(USER2) + trg.balanceOf(USER3);
        console.log("Total distributed:", actualTotal / 1e18, "TRG");

        vm.stopBroadcast();
    }
}
