// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/TRG.sol";

/**
 * @title TRGTest
 * @dev Comprehensive test suite for TRG token contract
 * 
 * Test coverage:
 * - Deployment
 * - Basic transfers
 * - Approval and transferFrom
 * - Mint functionality
 * - Burn functionality
 * - Error cases
 */
contract TRGTest is Test {
    // ============ State Variables ============
    
    TRG trg;
    
    // Test addresses
    address owner;
    address aya;
    address beatriz;
    address creator;
    
    // Constants
    uint256 constant INITIAL_SUPPLY = 4000e18;  // 4000 TRG
    uint256 constant AYA_AMOUNT = 200e18;       // 200 TRG
    uint256 constant BEATRIZ_AMOUNT = 150e18;   // 150 TRG
    uint256 constant CREATOR_AMOUNT = 3650e18;  // 3650 TRG

    // ============ Setup ============
    
    function setUp() public {
        // Create test addresses
        owner = address(this);
        aya = address(0xAA);
        beatriz = address(0xBB);
        creator = address(0xCC);
        
        // Deploy TRG with initial supply
        trg = new TRG(INITIAL_SUPPLY);
    }

    // ============ Deployment Tests ============
    
    function test_Deployment_TokenNameCorrect() public {
        assertEq(trg.name(), "Triangle Token");
    }
    
    function test_Deployment_TokenSymbolCorrect() public {
        assertEq(trg.symbol(), "TRG");
    }
    
    function test_Deployment_TokenDecimalsCorrect() public {
        assertEq(trg.decimals(), 18);
    }
    
    function test_Deployment_InitialSupplyCreated() public {
        assertEq(trg.totalSupply(), INITIAL_SUPPLY);
    }
    
    function test_Deployment_OwnerHasInitialSupply() public {
        assertEq(trg.balanceOf(owner), INITIAL_SUPPLY);
    }
    
    function test_Deployment_OwnerIsCorrect() public {
        assertEq(trg.owner(), owner);
    }

    // ============ Transfer Tests ============
    
    function test_Transfer_BasicTransfer() public {
        uint256 transferAmount = 100e18;
        
        // Owner transfers to Aya
        trg.transfer(aya, transferAmount);
        
        // Check balances
        assertEq(trg.balanceOf(owner), INITIAL_SUPPLY - transferAmount);
        assertEq(trg.balanceOf(aya), transferAmount);
    }
    
    function test_Transfer_MultipleTransfers() public {
        uint256 amount1 = 100e18;
        uint256 amount2 = 50e18;
        
        // First transfer
        trg.transfer(aya, amount1);
        assertEq(trg.balanceOf(aya), amount1);
        
        // Second transfer
        trg.transfer(beatriz, amount2);
        assertEq(trg.balanceOf(beatriz), amount2);
        
        // Check owner balance
        assertEq(trg.balanceOf(owner), INITIAL_SUPPLY - amount1 - amount2);
    }
    
    function test_Transfer_EmitsEvent() public {
        uint256 amount = 100e18;
        
        vm.expectEmit(true, true, false, true);
        emit Transfer(owner, aya, amount);
        
        trg.transfer(aya, amount);
    }
    
    function test_Transfer_RevertsInsufficientBalance() public {
        uint256 amount = INITIAL_SUPPLY + 1e18;  // More than owner has
        
        vm.expectRevert("Insufficient balance");
        trg.transfer(aya, amount);
    }
    
    function test_Transfer_RevertsToZeroAddress() public {
        uint256 amount = 100e18;
        
        vm.expectRevert("Transfer to zero address");
        trg.transfer(address(0), amount);
    }
    
    function test_Transfer_RevertsZeroAmount() public {
        vm.expectRevert("Transfer amount must be positive");
        trg.transfer(aya, 0);
    }

    // ============ Approval and TransferFrom Tests ============
    
    function test_Approve_SetAllowance() public {
        uint256 approveAmount = 1000e18;
        
        trg.approve(aya, approveAmount);
        
        assertEq(trg.allowance(owner, aya), approveAmount);
    }
    
    function test_Approve_EmitsEvent() public {
        uint256 approveAmount = 1000e18;
        
        vm.expectEmit(true, true, false, true);
        emit Approval(owner, aya, approveAmount);
        
        trg.approve(aya, approveAmount);
    }
    
    function test_TransferFrom_WithApproval() public {
        uint256 transferAmount = 500e18;
        uint256 approveAmount = 1000e18;
        
        // Owner approves Aya to spend 1000
        trg.approve(aya, approveAmount);
        
        // Aya transfers 500 from owner to Beatriz
        vm.prank(aya);
        trg.transferFrom(owner, beatriz, transferAmount);
        
        // Check balances
        assertEq(trg.balanceOf(owner), INITIAL_SUPPLY - transferAmount);
        assertEq(trg.balanceOf(beatriz), transferAmount);
        
        // Check remaining allowance
        assertEq(trg.allowance(owner, aya), approveAmount - transferAmount);
    }
    
    function test_TransferFrom_RevertsInsufficientAllowance() public {
        uint256 transferAmount = 500e18;
        
        // Approve only 100
        trg.approve(aya, 100e18);
        
        // Try to transfer 500 (more than approved)
        vm.prank(aya);
        vm.expectRevert("Insufficient allowance");
        trg.transferFrom(owner, beatriz, transferAmount);
    }
    
    function test_TransferFrom_RevertsInsufficientBalance() public {
        // Approve more than owner has
        trg.approve(aya, INITIAL_SUPPLY + 1000e18);
        
        // Try to transfer more than owner has
        vm.prank(aya);
        vm.expectRevert("Insufficient balance");
        trg.transferFrom(owner, beatriz, INITIAL_SUPPLY + 1e18);
    }

    // ============ Mint Tests ============
    
    function test_Mint_IncreasesTotalSupply() public {
        uint256 mintAmount = 1000e18;
        uint256 initialSupply = trg.totalSupply();
        
        trg.mint(aya, mintAmount);
        
        assertEq(trg.totalSupply(), initialSupply + mintAmount);
    }
    
    function test_Mint_UpdatesBalance() public {
        uint256 mintAmount = 1000e18;
        
        trg.mint(aya, mintAmount);
        
        assertEq(trg.balanceOf(aya), mintAmount);
    }
    
    function test_Mint_EmitsEvent() public {
        uint256 mintAmount = 1000e18;
        
        vm.expectEmit(true, false, false, true);
        emit Mint(aya, mintAmount);
        
        trg.mint(aya, mintAmount);
    }
    
    function test_Mint_RevertsByNonOwner() public {
        uint256 mintAmount = 1000e18;
        
        vm.prank(aya);
        vm.expectRevert("Only owner can mint");
        trg.mint(beatriz, mintAmount);
    }
    
    function test_Mint_RevertsToZeroAddress() public {
        uint256 mintAmount = 1000e18;
        
        vm.expectRevert("Cannot mint to zero address");
        trg.mint(address(0), mintAmount);
    }
    
    function test_Mint_RevertsZeroAmount() public {
        vm.expectRevert("Mint amount must be positive");
        trg.mint(aya, 0);
    }
    
    function test_Mint_MultipleTimesAllowed() public {
        uint256 amount1 = 100e18;
        uint256 amount2 = 200e18;
        
        trg.mint(aya, amount1);
        assertEq(trg.balanceOf(aya), amount1);
        
        trg.mint(aya, amount2);
        assertEq(trg.balanceOf(aya), amount1 + amount2);
        
        assertEq(trg.totalSupply(), INITIAL_SUPPLY + amount1 + amount2);
    }

    // ============ Burn Tests ============
    
    function test_Burn_DecreasesTotalSupply() public {
        uint256 burnAmount = 100e18;
        uint256 initialSupply = trg.totalSupply();
        
        trg.burn(burnAmount);
        
        assertEq(trg.totalSupply(), initialSupply - burnAmount);
    }
    
    function test_Burn_UpdatesBalance() public {
        uint256 burnAmount = 100e18;
        uint256 initialBalance = trg.balanceOf(owner);
        
        trg.burn(burnAmount);
        
        assertEq(trg.balanceOf(owner), initialBalance - burnAmount);
    }
    
    function test_Burn_EmitsEvent() public {
        uint256 burnAmount = 100e18;
        
        vm.expectEmit(true, false, false, true);
        emit Burn(owner, burnAmount);
        
        trg.burn(burnAmount);
    }
    
    function test_Burn_RevertsInsufficientBalance() public {
        vm.prank(aya);  // Aya has 0 balance
        vm.expectRevert("Insufficient balance to burn");
        trg.burn(1e18);
    }
    
    function test_Burn_RevertsZeroAmount() public {
        vm.expectRevert("Burn amount must be positive");
        trg.burn(0);
    }
    
    function test_Burn_ByNonOwner() public {
        // Transfer tokens to Aya
        trg.transfer(aya, 500e18);
        
        // Aya burns their own tokens
        vm.prank(aya);
        trg.burn(100e18);
        
        assertEq(trg.balanceOf(aya), 400e18);
        assertEq(trg.totalSupply(), INITIAL_SUPPLY - 100e18);
    }
    
    function test_BurnFrom_WithApproval() public {
        uint256 burnAmount = 100e18;
        
        // Transfer to Aya
        trg.transfer(aya, 500e18);
        
        // Aya approves owner to burn on their behalf
        vm.prank(aya);
        trg.approve(owner, burnAmount);
        
        // Owner burns Aya's tokens
        trg.burnFrom(aya, burnAmount);
        
        assertEq(trg.balanceOf(aya), 400e18);
        assertEq(trg.totalSupply(), INITIAL_SUPPLY - burnAmount);
    }
    
    function test_BurnFrom_RevertsInsufficientAllowance() public {
        trg.transfer(aya, 500e18);
        
        // Approve only 50
        vm.prank(aya);
        trg.approve(owner, 50e18);
        
        // Try to burn 100
        vm.expectRevert("Insufficient allowance");
        trg.burnFrom(aya, 100e18);
    }

    // ============ Allowance Tests ============
    
    function test_IncreaseAllowance() public {
        uint256 initialAllowance = 100e18;
        uint256 increase = 50e18;
        
        trg.approve(aya, initialAllowance);
        assertEq(trg.allowance(owner, aya), initialAllowance);
        
        trg.increaseAllowance(aya, increase);
        
        assertEq(trg.allowance(owner, aya), initialAllowance + increase);
    }
    
    function test_DecreaseAllowance() public {
        uint256 initialAllowance = 100e18;
        uint256 decrease = 30e18;
        
        trg.approve(aya, initialAllowance);
        trg.decreaseAllowance(aya, decrease);
        
        assertEq(trg.allowance(owner, aya), initialAllowance - decrease);
    }
    
    function test_DecreaseAllowance_RevertsIfNegative() public {
        trg.approve(aya, 50e18);
        
        vm.expectRevert("Decreased allowance below zero");
        trg.decreaseAllowance(aya, 100e18);
    }

    // ============ Integration Tests ============
    
    function test_Integration_DistributeInitialBalances() public {
        // Simulate initial distribution
        uint256 creatorBalance = INITIAL_SUPPLY;
        
        // Distribute to users
        trg.transfer(aya, AYA_AMOUNT);
        trg.transfer(beatriz, BEATRIZ_AMOUNT);
        
        // Check final balances
        assertEq(trg.balanceOf(aya), AYA_AMOUNT);
        assertEq(trg.balanceOf(beatriz), BEATRIZ_AMOUNT);
        assertEq(trg.balanceOf(owner), creatorBalance - AYA_AMOUNT - BEATRIZ_AMOUNT);
        
        // Check total supply unchanged
        assertEq(trg.totalSupply(), INITIAL_SUPPLY);
    }
    
    function test_Integration_MintAndTransfer() public {
        uint256 mintAmount = 500e18;
        
        // Mint new tokens
        trg.mint(aya, mintAmount);
        assertEq(trg.balanceOf(aya), mintAmount);
        
        // Transfer to Beatriz
        vm.prank(aya);
        trg.transfer(beatriz, 200e18);
        
        assertEq(trg.balanceOf(aya), mintAmount - 200e18);
        assertEq(trg.balanceOf(beatriz), 200e18);
    }
    
    function test_Integration_ComplexScenario() public {
        // 1. Initial distribution
        trg.transfer(aya, 500e18);
        trg.transfer(beatriz, 300e18);
        
        // 2. Aya approves Beatriz to spend
        vm.prank(aya);
        trg.approve(beatriz, 100e18);
        
        // 3. Beatriz transfers from Aya
        vm.prank(beatriz);
        trg.transferFrom(aya, beatriz, 50e18);
        
        // 4. Beatriz burns some
        vm.prank(beatriz);
        trg.burn(100e18);
        
        // 5. Owner mints more
        trg.mint(creator, 1000e18);
        
        // Final checks
        assertEq(trg.balanceOf(aya), 500e18 - 50e18);
        assertEq(trg.balanceOf(beatriz), 300e18 + 50e18 - 100e18);
        assertEq(trg.balanceOf(creator), 1000e18);
        assertEq(trg.totalSupply(), INITIAL_SUPPLY + 1000e18 - 100e18);
    }

    // ============ Event Declarations (for testing) ============
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Mint(address indexed to, uint256 amount);
    event Burn(address indexed from, uint256 amount);
}
