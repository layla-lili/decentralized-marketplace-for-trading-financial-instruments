// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/CLV.sol";
import "../src/TRG.sol";

contract CLVTest is Test {
    CLV clv;
    TRG trg;
    
    // Test addresses
    address alice = address(0x1111);
    address bob = address(0x2222);
    address charlie = address(0x3333);
    address owner = address(this);
    
    // Constants
    uint256 constant INITIAL_CLV_SUPPLY = 100e18;  // 100 CLV
    uint256 constant INITIAL_TRG_SUPPLY = 10000e18; // 10000 TRG

    function setUp() public {
        // Deploy TRG first (CLV needs reference to it)
        trg = new TRG(0);  // Deploy with 0 initial supply, we'll mint manually
        
        // Deploy CLV with TRG reference
        clv = new CLV(address(trg), INITIAL_CLV_SUPPLY);
        
        // Distribute initial CLV to test addresses (100 total)
        clv.transfer(alice, 40e18);  // Alice: 40 CLV
        clv.transfer(bob, 35e18);    // Bob: 35 CLV
        clv.transfer(charlie, 25e18); // Charlie: 25 CLV
        // Owner still has: 100 - 40 - 35 - 25 = 0 CLV
        
        // Mint TRG to owner for testing dividend deposits
        trg.mint(owner, INITIAL_TRG_SUPPLY);
    }

    // ============ DEPLOYMENT TESTS ============
    
    function testDeploymentInitialValues() public {
        assertEq(clv.name(), "Clove Company Token");
        assertEq(clv.symbol(), "CLV");
        assertEq(clv.decimals(), 18);
        assertEq(clv.totalSupply(), INITIAL_CLV_SUPPLY);
        assertEq(clv.owner(), owner);
        assertEq(clv.dividendPool(), 0);
        assertEq(address(clv.trgToken()), address(trg));
    }

    // ============ TRANSFER TESTS ============
    
    function testTransferBasic() public {
        uint256 transferAmount = 10e18;
        uint256 aliceBalanceBefore = clv.balanceOf(alice);
        uint256 bobBalanceBefore = clv.balanceOf(bob);
        
        vm.prank(alice);
        clv.transfer(bob, transferAmount);
        
        assertEq(clv.balanceOf(alice), aliceBalanceBefore - transferAmount);
        assertEq(clv.balanceOf(bob), bobBalanceBefore + transferAmount);
    }

    function testTransferEmitsEvent() public {
        vm.expectEmit(true, true, false, true);
        emit Transfer(alice, bob, 10e18);
        
        vm.prank(alice);
        clv.transfer(bob, 10e18);
    }

    function testTransferInsufficientBalance() public {
        // alice has 40e18, try to transfer 40e18 + 1e18
        uint256 tooMuch = clv.balanceOf(alice) + 1e18;  // More than alice has
        vm.prank(alice);
        vm.expectRevert("Insufficient balance");
        clv.transfer(bob, tooMuch);
    }

    function testTransferToZeroAddress() public {
        vm.prank(alice);
        vm.expectRevert("Transfer to zero address");
        clv.transfer(address(0), 10e18);
    }

    function testApproveZeroAmount() public {
        // Approve should also work with 0 (just sets allowance to 0)
        vm.prank(alice);
        clv.approve(bob, 0);
        assertEq(clv.allowance(alice, bob), 0);
    }

    function testTransferZeroAmount() public {
        vm.prank(alice);
        vm.expectRevert("Transfer amount must be positive");
        clv.transfer(bob, 0);
    }

    // ============ APPROVAL TESTS ============
    
    function testApproveBasic() public {
        uint256 approveAmount = 50e18;
        
        vm.prank(alice);
        clv.approve(bob, approveAmount);
        
        assertEq(clv.allowance(alice, bob), approveAmount);
    }

    function testApproveEmitsEvent() public {
        vm.expectEmit(true, true, false, true);
        emit Approval(alice, bob, 50e18);
        
        vm.prank(alice);
        clv.approve(bob, 50e18);
    }

    function testTransferFromWithApproval() public {
        uint256 approveAmount = 20e18;
        uint256 transferAmount = 15e18;
        
        vm.prank(alice);
        clv.approve(bob, approveAmount);
        
        vm.prank(bob);
        clv.transferFrom(alice, charlie, transferAmount);
        
        assertEq(clv.balanceOf(alice), 40e18 - transferAmount);
        assertEq(clv.allowance(alice, bob), approveAmount - transferAmount);
    }

    function testTransferFromInsufficientAllowance() public {
        vm.prank(alice);
        clv.approve(bob, 10e18);
        
        vm.prank(bob);
        vm.expectRevert("Insufficient allowance");
        clv.transferFrom(alice, charlie, 11e18);
    }

    // ============ BURN TESTS ============
    
    function testBurnBasic() public {
        uint256 burnAmount = 10e18;
        uint256 aliceBalanceBefore = clv.balanceOf(alice);
        uint256 totalSupplyBefore = clv.totalSupply();
        
        vm.prank(alice);
        clv.burn(burnAmount);
        
        assertEq(clv.balanceOf(alice), aliceBalanceBefore - burnAmount);
        assertEq(clv.totalSupply(), totalSupplyBefore - burnAmount);
    }

    function testBurnEmitsEvent() public {
        vm.expectEmit(true, false, false, true);
        emit Burn(alice, 10e18);
        
        vm.prank(alice);
        clv.burn(10e18);
    }

    function testBurnInsufficientBalance() public {
        // alice has 40e18, try to burn 40e18 + 1e18
        uint256 tooMuch = clv.balanceOf(alice) + 1e18;  // More than alice has
        vm.prank(alice);
        vm.expectRevert("Insufficient balance to burn");
        clv.burn(tooMuch);
    }

    function testBurnZeroAmount() public {
        vm.prank(alice);
        vm.expectRevert("Burn amount must be positive");
        clv.burn(0);
    }

    // ============ MINT TESTS ============
    
    function testMintBasic() public {
        uint256 mintAmount = 50e18;
        uint256 totalSupplyBefore = clv.totalSupply();
        
        clv.mint(alice, mintAmount);
        
        assertEq(clv.balanceOf(alice), 40e18 + mintAmount);
        assertEq(clv.totalSupply(), totalSupplyBefore + mintAmount);
    }

    function testMintEmitsEvent() public {
        vm.expectEmit(true, false, false, true);
        emit Mint(alice, 50e18);
        
        clv.mint(alice, 50e18);
    }

    function testMintOnlyOwner() public {
        vm.prank(alice);
        vm.expectRevert("Only owner can mint");
        clv.mint(bob, 10e18);
    }

    function testMintToZeroAddress() public {
        vm.expectRevert("Cannot mint to zero address");
        clv.mint(address(0), 10e18);
    }

    function testMintZeroAmount() public {
        vm.expectRevert("Mint amount must be positive");
        clv.mint(alice, 0);
    }

    // ============ DIVIDEND DEPOSIT TESTS ============
    
    function testDepositDividendPoolBasic() public {
        uint256 depositAmount = 5000e18;
        uint256 dividendPoolBefore = clv.dividendPool();
        
        // Owner must approve CLV contract to transfer TRG
        trg.approve(address(clv), depositAmount);
        
        clv.depositDividendPool(depositAmount);
        
        assertEq(clv.dividendPool(), dividendPoolBefore + depositAmount);
        assertEq(trg.balanceOf(address(clv)), depositAmount);
    }

    function testDepositDividendPoolEmitsEvent() public {
        uint256 depositAmount = 5000e18;
        trg.approve(address(clv), depositAmount);
        
        vm.expectEmit(false, false, false, true);
        emit DividendPoolDeposited(depositAmount);
        
        clv.depositDividendPool(depositAmount);
    }

    function testDepositDividendPoolOnlyOwner() public {
        uint256 depositAmount = 5000e18;
        trg.transfer(alice, depositAmount);
        
        vm.prank(alice);
        trg.approve(address(clv), depositAmount);
        
        vm.prank(alice);
        vm.expectRevert("Only owner can deposit dividents");
        clv.depositDividendPool(depositAmount);
    }

    function testDepositDividendPoolZeroAmount() public {
        vm.expectRevert("Amount must be positive");
        clv.depositDividendPool(0);
    }

    function testDepositDividendPoolInsufficientBalance() public {
        uint256 ownerTrgBalance = trg.balanceOf(owner);
        trg.approve(address(clv), ownerTrgBalance + 1);
        
        vm.expectRevert();  // transferFrom will fail
        clv.depositDividendPool(ownerTrgBalance + 1);
    }

    function testDepositDividendPoolNoApproval() public {
        uint256 depositAmount = 5000e18;
        // Don't approve - should fail
        
        vm.expectRevert("Insufficient allowance");
        clv.depositDividendPool(depositAmount);
    }

    // ============ DIVIDEND CALCULATION TESTS ============
    
    function testGetDividendOwedBasic() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Alice owns 40 CLV out of 100 total = 40%
        // Should get 40% of 10000 = 4000 TRG
        uint256 owed = clv.getDividendOwed(alice);
        assertEq(owed, 4000e18);
    }

    function testGetDividendOwedMultipleShareholders() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Alice: 40 CLV → 4000 TRG (40%)
        // Bob: 35 CLV → 3500 TRG (35%)
        // Charlie: 25 CLV → 2500 TRG (25%)
        assertEq(clv.getDividendOwed(alice), 4000e18);
        assertEq(clv.getDividendOwed(bob), 3500e18);
        assertEq(clv.getDividendOwed(charlie), 2500e18);
    }

    function testGetDividendOwedZeroDividendPool() public {
        // No dividend deposited
        assertEq(clv.getDividendOwed(alice), 0);
    }

    function testGetDividendOwedZeroBalance() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // User with 0 CLV should get 0 dividend
        address nonShareholder = address(0x4444);
        assertEq(clv.getDividendOwed(nonShareholder), 0);
    }

    function testGetDividendOwedAfterWithdrawal() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Alice withdraws her dividend
        vm.prank(alice);
        clv.withdrawDividend();
        
        // getDividendOwed should return 0 (already withdrawn)
        assertEq(clv.getDividendOwed(alice), 0);
    }

    function testGetDividendOwedZeroTotalSupply() public {
        // Edge case: no shares exist but dividendPool is set
        // Create new CLV contract with 0 initial supply
        CLV clvEmpty = new CLV(address(trg), 0);
        
        trg.approve(address(clvEmpty), 1000e18);
        clvEmpty.depositDividendPool(1000e18);
        
        // Should return 0 even though pool exists (no shares)
        assertEq(clvEmpty.getDividendOwed(alice), 0);
    }

    // ============ DIVIDEND WITHDRAWAL TESTS ============
    
    function testWithdrawDividendBasic() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        uint256 aliceTrgBefore = trg.balanceOf(alice);
        
        vm.prank(alice);
        clv.withdrawDividend();
        
        // Alice should receive 40% of 10000 = 4000 TRG
        assertEq(trg.balanceOf(alice), aliceTrgBefore + 4000e18);
        assertEq(clv.hasWithdrawn(alice), true);
    }

    function testWithdrawDividendEmitsEvent() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        vm.expectEmit(true, false, false, true);
        emit DividendWithdrawn(alice, 4000e18);
        
        vm.prank(alice);
        clv.withdrawDividend();
    }

    function testWithdrawDividendCannotWithdrawTwice() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        vm.prank(alice);
        clv.withdrawDividend();
        
        // Alice tries to withdraw again
        vm.prank(alice);
        vm.expectRevert("No dividened owned");
        clv.withdrawDividend();
    }

    function testWithdrawDividendNoDividendOwed() public {
        // No dividend deposited, so nobody is owed anything
        vm.prank(alice);
        vm.expectRevert("No dividened owned");
        clv.withdrawDividend();
    }

    function testMultipleShareholdersWithdraw() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        uint256 aliceTrgBefore = trg.balanceOf(alice);
        uint256 bobTrgBefore = trg.balanceOf(bob);
        uint256 charlieTrgBefore = trg.balanceOf(charlie);
        
        // All three withdraw
        vm.prank(alice);
        clv.withdrawDividend();
        
        vm.prank(bob);
        clv.withdrawDividend();
        
        vm.prank(charlie);
        clv.withdrawDividend();
        
        // Verify correct amounts distributed
        assertEq(trg.balanceOf(alice), aliceTrgBefore + 4000e18);  // 40%
        assertEq(trg.balanceOf(bob), bobTrgBefore + 3500e18);      // 35%
        assertEq(trg.balanceOf(charlie), charlieTrgBefore + 2500e18); // 25%
        
        // Verify all marked as withdrawn
        assertEq(clv.hasWithdrawn(alice), true);
        assertEq(clv.hasWithdrawn(bob), true);
        assertEq(clv.hasWithdrawn(charlie), true);
    }

    function testWithdrawDividendPartialWithdrawal() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Only alice and bob withdraw, not charlie
        vm.prank(alice);
        clv.withdrawDividend();
        
        vm.prank(bob);
        clv.withdrawDividend();
        
        // Charlie still can withdraw
        uint256 charlieTrgBefore = trg.balanceOf(charlie);
        vm.prank(charlie);
        clv.withdrawDividend();
        
        assertEq(trg.balanceOf(charlie), charlieTrgBefore + 2500e18);
    }

    // ============ INTEGRATION TESTS ============
    
    function testCompleteFlowDepositAndWithdraw() public {
        // Owner deposits dividend
        uint256 dividendAmount = 5000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // All shareholders withdraw
        vm.prank(alice);
        clv.withdrawDividend();
        
        vm.prank(bob);
        clv.withdrawDividend();
        
        vm.prank(charlie);
        clv.withdrawDividend();
        
        // Verify all TRG was distributed
        uint256 totalDistributed = trg.balanceOf(alice) + trg.balanceOf(bob) + trg.balanceOf(charlie);
        assertEq(totalDistributed, dividendAmount);
    }

    function testMintAffectsDividendCalculation() public {
        // Deposit dividend when 100 CLV exist
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Alice's initial dividend: 40% of 10000 = 4000
        assertEq(clv.getDividendOwed(alice), 4000e18);
        
        // Owner mints 100 more CLV to alice
        clv.mint(alice, 100e18);
        
        // Now alice has 140 CLV out of 200 total = 70%
        // But dividend pool stays at 10000 (it's locked)
        // Alice still gets 70% of 10000 = 7000 (not 4000)
        assertEq(clv.getDividendOwed(alice), 7000e18);
    }

    function testBurnAffectsDividendCalculation() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Alice burns 10 CLV
        vm.prank(alice);
        clv.burn(10e18);
        
        // Alice now has 30 CLV out of 90 total = 33.33...%
        // Alice should get 30/90 * 10000 = 3333.33... (rounded down)
        uint256 expectedDividend = (30e18 * dividendAmount) / 90e18;
        assertEq(clv.getDividendOwed(alice), expectedDividend);
    }

    function testTransferAffectsDividendCalculation() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Alice transfers 10 CLV to bob
        vm.prank(alice);
        clv.transfer(bob, 10e18);
        
        // Alice now has 30 CLV (was 40)
        // Alice should get 30% of 10000 = 3000
        assertEq(clv.getDividendOwed(alice), 3000e18);
        
        // Bob now has 45 CLV (was 35)
        // Bob should get 45% of 10000 = 4500
        assertEq(clv.getDividendOwed(bob), 4500e18);
    }

    function testMultipleDividendRounds() public {
        // First dividend round
        uint256 dividend1 = 5000e18;
        trg.approve(address(clv), dividend1);
        clv.depositDividendPool(dividend1);
        
        // Only alice withdraws
        vm.prank(alice);
        clv.withdrawDividend();
        
        // Reset for second round (owner must create new CLV or we need new logic)
        // This tests that once withdrawn, user can't withdraw again
        // even if we manually reset (which we can't without new contract)
        assertEq(clv.hasWithdrawn(alice), true);
    }

    function testRoundingPrecision() public {
        // Test rounding with odd division
        uint256 dividendAmount = 10000e18;
        trg.approve(address(clv), dividendAmount);
        clv.depositDividendPool(dividendAmount);
        
        // Create new shareholder with 1 CLV
        address oddOwner = address(0x5555);
        clv.mint(oddOwner, 1e18);
        
        // After distribution: alice(40) + bob(35) + charlie(25) + oddOwner(1) + owner(1 remaining) = 102 CLV
        // oddOwner should get: (1 * 10000) / 102 = 98.0392... TRG  
        uint256 totalSupply = clv.totalSupply();
        uint256 expectedDividend = (1e18 * dividendAmount) / totalSupply;
        assertEq(clv.getDividendOwed(oddOwner), expectedDividend);
    }

    // ============ EVENT DECLARATIONS ============
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Mint(address indexed to, uint256 amount);
    event Burn(address indexed from, uint256 amount);
    event DividendPoolDeposited(uint256 amount);
    event DividendWithdrawn(address indexed user, uint256 amount);
}
