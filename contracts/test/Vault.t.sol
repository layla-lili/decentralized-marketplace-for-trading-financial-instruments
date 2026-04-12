// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/Vault.sol";
import "../src/TRG.sol";

contract VaultTest is Test {
    Vault vault;
    TRG trg;
    
    address owner;
    address alice;
    address bob;
    
    function setUp() external {
        owner = address(this);
        alice = makeAddr("alice");
        bob = makeAddr("bob");
        
        // Deploy TRG
        trg = new TRG(0);  // or your TRG constructor params
        
        // Deploy Vault
        vault = new Vault();
        
        // Mint TRG for testing
        trg.mint(alice, 1000e18);
        trg.mint(bob, 500e18);
    }
    
    // Test 1: Owner can be set
    function test_constructor_sets_owner() external view {
        assertEq(vault.owner(), owner);
    }
    
    // Test 2: User can deposit (after approving Vault)
    function test_recordDeposit_updates_holdings() external {
        uint256 depositAmount = 100e18;
        
        // Alice approves vault to take 100 TRG
        vm.prank(alice);
        trg.approve(address(vault), depositAmount);
        
        // Alice transfers to vault
        vm.prank(alice);
        trg.transfer(address(vault), depositAmount);
        
        // Owner records the deposit
        vault.recordDeposit(alice, address(trg), depositAmount);
        
        // Check holdings updated
        assertEq(vault.getHolding(alice, address(trg)), depositAmount);
    }
    
    // Test 3: Only owner can record deposits
    function test_recordDeposit_fails_if_not_owner() external {
        vm.prank(alice);  // Call as alice, not owner
        vm.expectRevert("Only owner can call");
        vault.recordDeposit(alice, address(trg), 100e18);
    }
    
    // Test 4: Owner can withdraw
    function test_operateWithdrawal_sends_tokens() external {
        // Setup: deposit first
        vm.prank(alice);
        trg.transfer(address(vault), 100e18);
        vault.recordDeposit(alice, address(trg), 100e18);
        
        // Alice balance after deposit: 1000 - 100 = 900e18
        assertEq(trg.balanceOf(alice), 900e18);
        
        // Withdraw
        vault.operateWithdrawal(alice, address(trg), 50e18);
        
        // Check holdings reduced
        assertEq(vault.getHolding(alice, address(trg)), 50e18);
        
        // Check alice received tokens: 900 + 50 = 950e18
        assertEq(trg.balanceOf(alice), 950e18);
    }
    
    // Test 5: Can't withdraw more than holding
    function test_operateWithdrawal_fails_if_insufficient() external {
        vm.expectRevert("Insufficient holdings");
        vault.operateWithdrawal(bob, address(trg), 1000e18);
    }
    
    // Test 6: Multiple deposits accumulate
    function test_recordDeposit_multiple_accumulate() external {
        vm.prank(alice);
        trg.transfer(address(vault), 100e18);
        vault.recordDeposit(alice, address(trg), 100e18);
        
        vm.prank(alice);
        trg.transfer(address(vault), 50e18);
        vault.recordDeposit(alice, address(trg), 50e18);
        
        // Should have 150 total
        assertEq(vault.getHolding(alice, address(trg)), 150e18);
    }
    
    // Test 7: Can't deposit zero amount
    function test_recordDeposit_fails_if_zero_amount() external {
        vm.expectRevert("Amount must be positive");
        vault.recordDeposit(alice, address(trg), 0);
    }
    
    // Test 8: Can't withdraw to zero address
    function test_operateWithdrawal_fails_if_zero_address() external {
        vm.expectRevert("Invalid user");
        vault.operateWithdrawal(address(0), address(trg), 100e18);
    }
    
    // Test 9: Partial withdrawal works correctly
    function test_operateWithdrawal_partial() external {
        // Deposit 200
        vm.prank(alice);
        trg.transfer(address(vault), 200e18);
        vault.recordDeposit(alice, address(trg), 200e18);
        
        // Alice balance after deposit: 1000 - 200 = 800e18
        assertEq(trg.balanceOf(alice), 800e18);
        
        // Withdraw 75 (partial)
        vault.operateWithdrawal(alice, address(trg), 75e18);
        
        // Should have 125 left in vault
        assertEq(vault.getHolding(alice, address(trg)), 125e18);
        // Alice balance: 800 + 75 = 875e18
        assertEq(trg.balanceOf(alice), 875e18);
    }
    
    // Test 10: Vault balance matches holdings
    function test_vault_balance_integrity() external {
        vm.prank(alice);
        trg.transfer(address(vault), 100e18);
        vault.recordDeposit(alice, address(trg), 100e18);
        
        vm.prank(bob);
        trg.transfer(address(vault), 50e18);
        vault.recordDeposit(bob, address(trg), 50e18);
        
        // Vault should hold exactly 150e18
        uint256 vaultBalance = trg.balanceOf(address(vault));
        assertEq(vaultBalance, 150e18);
    }

//     Test multiple deposits to same user
// Test partial withdrawal
// Test can't record deposit with invalid inputs
// Test balance integrity (vault balance should match sum of holdings)
// Test different tokens in vault simultaneously
}