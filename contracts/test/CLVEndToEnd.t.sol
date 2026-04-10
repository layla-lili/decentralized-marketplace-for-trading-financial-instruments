// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "forge-std/console.sol";
import "../src/CLV.sol";
import "../src/TRG.sol";

/**
 * @title CLVEndToEndTest
 * @dev Complete dividend flow test with detailed logging
 */
contract CLVEndToEndTest is Test {
    CLV clv;
    TRG trg;
    
    address aya = address(0x1111);
    address beatriz = address(0x2222);
    address creator = address(0x3333);
    address deployer = address(this);
    
    uint256 INITIAL_CLV = 100e18;
    uint256 DIVIDEND_POOL = 10000e18;

    function setUp() public {
        // Deploy TRG
        trg = new TRG(0);
        
        // Deploy CLV
        clv = new CLV(address(trg), INITIAL_CLV);
        
        // Distribute CLV shares
        clv.transfer(aya, 40e18);      // 40%
        clv.transfer(beatriz, 35e18);  // 35%
        clv.transfer(creator, 25e18);  // 25%
        // deployer: 0
        
        // Mint TRG for dividend pool
        trg.mint(deployer, DIVIDEND_POOL);
    }

    function testEndToEndDividendFlow() public {
        console.log("\n");
        console.log("=== END-TO-END DIVIDEND FLOW TEST ===");

        // ========== STEP 1: Check Initial State ==========
        console.log("\n[STEP 1] Initial State");
        console.log("================================");
        
        uint256 totalClv = clv.totalSupply();
        console.log("Total CLV supply:", totalClv / 1e18);
        
        console.log("\nShareholder balances:");
        console.log("  Aya:      %d CLV", clv.balanceOf(aya) / 1e18);
        console.log("  Beatriz:  %d CLV", clv.balanceOf(beatriz) / 1e18);
        console.log("  Creator:  %d CLV", clv.balanceOf(creator) / 1e18);
        
        console.log("\nDividend pool: %d TRG", clv.dividendPool() / 1e18);
        
        // ========== STEP 2: Deposit Dividend ==========
        console.log("\n[STEP 2] Owner Deposits Dividend");
        console.log("================================");
        
        console.log("Deployer TRG balance before: %d TRG", trg.balanceOf(deployer) / 1e18);
        
        // Approve and deposit
        trg.approve(address(clv), DIVIDEND_POOL);
        clv.depositDividendPool(DIVIDEND_POOL);
        
        console.log("Deposited: %d TRG", DIVIDEND_POOL / 1e18);
        console.log("Dividend pool after: %d TRG", clv.dividendPool() / 1e18);
        console.log("Contract TRG balance: %d TRG", trg.balanceOf(address(clv)) / 1e18);
        
        // ========== STEP 3: Calculate Dividends ==========
        console.log("\n[STEP 3] Calculate Expected Dividends");
        console.log("================================");
        console.log("Formula: (userCLV * dividendPool) / totalCLV\n");
        
        uint256 ayaDividend = clv.getDividendOwed(aya);
        uint256 beatrizDividend = clv.getDividendOwed(beatriz);
        uint256 creatorDividend = clv.getDividendOwed(creator);
        
        console.log("Aya dividend:     (40 * 10000) / 100 = %d TRG", ayaDividend / 1e18);
        console.log("Beatriz dividend: (35 * 10000) / 100 = %d TRG", beatrizDividend / 1e18);
        console.log("Creator dividend: (25 * 10000) / 100 = %d TRG", creatorDividend / 1e18);
        
        uint256 totalToBe = ayaDividend + beatrizDividend + creatorDividend;
        console.log("\nTotal to distribute: %d TRG", totalToBe / 1e18);
        console.log("Available in pool:  %d TRG", clv.dividendPool() / 1e18);
        console.log("\nMatch: %s", totalToBe == clv.dividendPool() ? "YES" : "NO");
        
        // ========== STEP 4: Withdraw Dividends ==========
        console.log("\n[STEP 4] Shareholders Withdraw Dividends");
        console.log("================================");
        
        console.log("\nBEFORE withdrawals:");
        console.log("  Aya TRG:      %d", trg.balanceOf(aya) / 1e18);
        console.log("  Beatriz TRG:  %d", trg.balanceOf(beatriz) / 1e18);
        console.log("  Creator TRG:  %d", trg.balanceOf(creator) / 1e18);
        
        // Aya withdraws
        vm.prank(aya);
        clv.withdrawDividend();
        console.log("[SUCCESS] Aya withdrew %d TRG", ayaDividend / 1e18);
        
        // Beatriz withdraws
        vm.prank(beatriz);
        clv.withdrawDividend();
        console.log("[SUCCESS] Beatriz withdrew %d TRG", beatrizDividend / 1e18);
        
        // Creator withdraws
        vm.prank(creator);
        clv.withdrawDividend();
        console.log("[SUCCESS] Creator withdrew %d TRG", creatorDividend / 1e18);
        
        // ========== STEP 5: Verify Results ==========
        console.log("\n[STEP 5] Verify Results");
        console.log("================================");
        
        console.log("\nAFTER withdrawals:");
        console.log("  Aya TRG:      %d (expected: %d) %s", 
            trg.balanceOf(aya) / 1e18, 
            ayaDividend / 1e18,
            trg.balanceOf(aya) == ayaDividend ? "OK" : "FAIL");
        
        console.log("  Beatriz TRG:  %d (expected: %d) %s", 
            trg.balanceOf(beatriz) / 1e18, 
            beatrizDividend / 1e18,
            trg.balanceOf(beatriz) == beatrizDividend ? "OK" : "FAIL");
        
        console.log("  Creator TRG:  %d (expected: %d) %s", 
            trg.balanceOf(creator) / 1e18, 
            creatorDividend / 1e18,
            trg.balanceOf(creator) == creatorDividend ? "OK" : "FAIL");
        
        // ========== STEP 6: Final Verification ==========
        console.log("\n[STEP 6] Final Verification");
        console.log("================================");
        
        uint256 totalDistributed = trg.balanceOf(aya) + trg.balanceOf(beatriz) + trg.balanceOf(creator);
        console.log("Total distributed:     %d TRG", totalDistributed / 1e18);
        console.log("Original deposited:    %d TRG", DIVIDEND_POOL / 1e18);
        console.log("Remaining in pool:     %d TRG", trg.balanceOf(address(clv)) / 1e18);
        
        console.log("\nWithdrawal flags:");
        console.log("  Aya hasWithdrawn:     %s", clv.hasWithdrawn(aya) ? "true" : "false");
        console.log("  Beatriz hasWithdrawn: %s", clv.hasWithdrawn(beatriz) ? "true" : "false");
        console.log("  Creator hasWithdrawn: %s", clv.hasWithdrawn(creator) ? "true" : "false");
        
        // ========== ASSERTIONS ==========
        console.log("\n[ASSERTIONS] Checks");
        console.log("================================");
        
        assertEq(trg.balanceOf(aya), ayaDividend, "Aya received correct dividend");
        assertEq(trg.balanceOf(beatriz), beatrizDividend, "Beatriz received correct dividend");
        assertEq(trg.balanceOf(creator), creatorDividend, "Creator received correct dividend");
        assertEq(totalDistributed, DIVIDEND_POOL, "Total matches dividend pool");
        assertEq(clv.hasWithdrawn(aya), true, "Aya marked as withdrawn");
        assertEq(clv.hasWithdrawn(beatriz), true, "Beatriz marked as withdrawn");
        assertEq(clv.hasWithdrawn(creator), true, "Creator marked as withdrawn");
        
        console.log("\n[SUCCESS] ALL CHECKS PASSED - DIVIDEND FLOW WORKS CORRECTLY");
        console.log("\n");
    }

    function testPreventDoubleWithdrawal() public {
        console.log("\n");
        console.log("=== DOUBLE WITHDRAWAL PREVENTION TEST ===");
        
        // Setup
        trg.approve(address(clv), DIVIDEND_POOL);
        clv.depositDividendPool(DIVIDEND_POOL);
        
        console.log("\n[STEP 1] Aya withdraws dividend");
        vm.prank(aya);
        clv.withdrawDividend();
        uint256 firstAmount = trg.balanceOf(aya);
        console.log("[SUCCESS] Received: %d TRG", firstAmount / 1e18);
        
        console.log("\n[STEP 2] Aya tries to withdraw again");
        vm.prank(aya);
        vm.expectRevert("No dividened owned");
        clv.withdrawDividend();
        console.log("[SUCCESS] Correctly prevented double withdrawal");
        
        uint256 secondAmount = trg.balanceOf(aya);
        assertEq(firstAmount, secondAmount, "Balance unchanged");
        console.log("\n[SUCCESS] DOUBLE WITHDRAWAL PROTECTION WORKS");
        console.log("\n");
    }

    function testPartialWithdrawals() public {
        console.log("\n");
        console.log("=== PARTIAL WITHDRAWAL TEST ===");
        
        // Setup
        trg.approve(address(clv), DIVIDEND_POOL);
        clv.depositDividendPool(DIVIDEND_POOL);
        
        console.log("\n[STEP 1] Only Aya withdraws initially");
        vm.prank(aya);
        clv.withdrawDividend();
        console.log("[SUCCESS] Aya withdrew");
        
        console.log("\n[STEP 2] Check Beatriz can still withdraw");
        uint256 beatrizOwed = clv.getDividendOwed(beatriz);
        console.log("Beatriz still owed: %d TRG", beatrizOwed / 1e18);
        assertGt(beatrizOwed, 0, "Beatriz still has dividend owed");
        
        vm.prank(beatriz);
        clv.withdrawDividend();
        console.log("[SUCCESS] Beatriz withdrew");
        
        console.log("\n[STEP 3] Check Creator can still withdraw");
        uint256 creatorOwed = clv.getDividendOwed(creator);
        console.log("Creator still owed: %d TRG", creatorOwed / 1e18);
        assertGt(creatorOwed, 0, "Creator still has dividend owed");
        
        vm.prank(creator);
        clv.withdrawDividend();
        console.log("[SUCCESS] Creator withdrew");
        
        console.log("\n[SUCCESS] PARTIAL WITHDRAWALS WORK CORRECTLY");
        console.log("\n");
    }
}
