// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/ROO.sol";
import "../src/TRG.sol";

contract ROOTest is Test {
    ROO roo;
    TRG trg;
    
    address alice = address(0x1111);
    address bob = address(0x2222);
    address charlie = address(0x3333);
    address owner = address(this);
    
    uint256 constant INITIAL_ROO_SUPPLY = 100e18;  // 100 ROO
    uint256 constant INITIAL_TRG_SUPPLY = 10000e18; // 10000 TRG

    function setUp() public {
        // Deploy TRG first (ROO needs reference to it)
        trg = new TRG(0);
        
        // Deploy ROO with TRG reference
        roo = new ROO(address(trg), INITIAL_ROO_SUPPLY);
        
        // Distribute initial ROO to test addresses
        roo.transfer(alice, 40e18);  // Alice: 40 ROO
        roo.transfer(bob, 35e18);    // Bob: 35 ROO
        roo.transfer(charlie, 25e18); // Charlie: 25 ROO
        
        // Mint TRG to owner for testing dividend deposits
        trg.mint(owner, INITIAL_TRG_SUPPLY);
    }

    // ============ DEPLOYMENT TESTS ============
    
    function testDeploymentInitialValues() public view {
        assertEq(roo.name(), "Clove company Token");
        assertEq(roo.symbol(), "ROO");
        assertEq(roo.decimals(), 18);
        assertEq(roo.totalSupply(), INITIAL_ROO_SUPPLY);
        assertEq(roo.owner(), owner);
        assertEq(roo.dividendPool(), 0);
        assertEq(address(roo.trgToken()), address(trg));
    }

    // ============ TRANSFER TESTS ============
    
    function testTransferBasic() public {
        uint256 transferAmount = 10e18;
        uint256 aliceBalanceBefore = roo.balanceOf(alice);
        uint256 bobBalanceBefore = roo.balanceOf(bob);
        
        vm.prank(alice);
        roo.transfer(bob, transferAmount);
        
        assertEq(roo.balanceOf(alice), aliceBalanceBefore - transferAmount);
        assertEq(roo.balanceOf(bob), bobBalanceBefore + transferAmount);
    }

    function testTransferEmitsEvent() public {
        vm.expectEmit(true, true, false, true);
        emit Transfer(alice, bob, 10e18);
        
        vm.prank(alice);
        roo.transfer(bob, 10e18);
    }

    function testTransferInsufficientBalance() public {
        uint256 tooMuch = roo.balanceOf(alice) + 1e18;
        vm.prank(alice);
        vm.expectRevert("Insufficient balance");
        roo.transfer(bob, tooMuch);
    }

    // ============ BURN TESTS ============
    
    function testBurnBasic() public {
        uint256 burnAmount = 10e18;
        uint256 aliceBalanceBefore = roo.balanceOf(alice);
        uint256 totalSupplyBefore = roo.totalSupply();
        
        vm.prank(alice);
        roo.burn(burnAmount);
        
        assertEq(roo.balanceOf(alice), aliceBalanceBefore - burnAmount);
        assertEq(roo.totalSupply(), totalSupplyBefore - burnAmount);
    }

    // ============ DIVIDEND DEPOSIT TESTS ============
    
    function testDepositDividendPoolBasic() public {
        uint256 depositAmount = 5000e18;
        uint256 dividendPoolBefore = roo.dividendPool();
        
        trg.approve(address(roo), depositAmount);
        roo.depositDividendPool(depositAmount);
        
        assertEq(roo.dividendPool(), dividendPoolBefore + depositAmount);
        assertEq(trg.balanceOf(address(roo)), depositAmount);
    }

    function testDepositDividendPoolOnlyOwner() public {
        uint256 depositAmount = 5000e18;
        trg.transfer(alice, depositAmount);
        
        vm.prank(alice);
        trg.approve(address(roo), depositAmount);
        
        vm.prank(alice);
        vm.expectRevert("Only owner can deposit dividents");
        roo.depositDividendPool(depositAmount);
    }

    // ============ DIVIDEND CALCULATION TESTS ============
    
    function testGetDividendOwedBasic() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(roo), dividendAmount);
        roo.depositDividendPool(dividendAmount);
        
        uint256 owed = roo.getDividendOwed(alice);
        assertEq(owed, 4000e18);  // 40% of 10000
    }

    function testGetDividendOwedMultipleShareholders() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(roo), dividendAmount);
        roo.depositDividendPool(dividendAmount);
        
        assertEq(roo.getDividendOwed(alice), 4000e18);    // 40%
        assertEq(roo.getDividendOwed(bob), 3500e18);      // 35%
        assertEq(roo.getDividendOwed(charlie), 2500e18);  // 25%
    }

    function testGetDividendOwedAfterWithdrawal() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(roo), dividendAmount);
        roo.depositDividendPool(dividendAmount);
        
        vm.prank(alice);
        roo.withdrawDividend();
        
        assertEq(roo.getDividendOwed(alice), 0);
    }

    // ============ DIVIDEND WITHDRAWAL TESTS ============
    
    function testWithdrawDividendBasic() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(roo), dividendAmount);
        roo.depositDividendPool(dividendAmount);
        
        uint256 aliceTrgBefore = trg.balanceOf(alice);
        
        vm.prank(alice);
        roo.withdrawDividend();
        
        assertEq(trg.balanceOf(alice), aliceTrgBefore + 4000e18);
        assertEq(roo.hasWithdrawn(alice), true);
    }

    function testWithdrawDividendCannotWithdrawTwice() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(roo), dividendAmount);
        roo.depositDividendPool(dividendAmount);
        
        vm.prank(alice);
        roo.withdrawDividend();
        
        vm.prank(alice);
        vm.expectRevert("No dividened owned");
        roo.withdrawDividend();
    }

    function testMultipleShareholdersWithdraw() public {
        uint256 dividendAmount = 10000e18;
        trg.approve(address(roo), dividendAmount);
        roo.depositDividendPool(dividendAmount);
        
        uint256 aliceTrgBefore = trg.balanceOf(alice);
        uint256 bobTrgBefore = trg.balanceOf(bob);
        uint256 charlieTrgBefore = trg.balanceOf(charlie);
        
        vm.prank(alice);
        roo.withdrawDividend();
        
        vm.prank(bob);
        roo.withdrawDividend();
        
        vm.prank(charlie);
        roo.withdrawDividend();
        
        assertEq(trg.balanceOf(alice), aliceTrgBefore + 4000e18);
        assertEq(trg.balanceOf(bob), bobTrgBefore + 3500e18);
        assertEq(trg.balanceOf(charlie), charlieTrgBefore + 2500e18);
    }

    // ============ EVENT DECLARATIONS ============
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Mint(address indexed to, uint256 amount);
    event Burn(address indexed from, uint256 amount);
    event DividendPoolDeposited(uint256 amount);
    event DividendWithdrawn(address indexed user, uint256 amount);
}
