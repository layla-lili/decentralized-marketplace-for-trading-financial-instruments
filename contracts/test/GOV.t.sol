//SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/GOV.sol";
import "../src/TRG.sol";

contract GOVTest is Test {
    GOV gov;
    TRG trg;

    // Test addresses
    address owner;
    address alice;
    address bob;
    address carol;

    // Constants for testing
    uint256 constant FACE_VALUE_1000 = 1000e18;      // 1000 TRG
    uint256 constant FACE_VALUE_500 = 500e18;        // 500 TRG
    uint256 constant FACE_VALUE_2000 = 2000e18;      // 2000 TRG
    uint256 constant INTEREST_RATE_5_PERCENT = 500;  // 5.00%
    uint256 constant INTEREST_RATE_3_PERCENT = 300;  // 3.00%
    uint256 constant INTEREST_RATE_10_PERCENT = 1000; // 10.00%
    uint256 constant MATURITY_BLOCKS_AHEAD = 100;    // 100 blocks

    // Events (copied from GOV contract for testing)
    event BondIssued(
        uint256 indexed bondId,
        address indexed issuedTo,
        uint256 faceValue,
        uint256 interestRate,
        uint256 maturityBlock
    );

    event BondTransferred(
        uint256 indexed bondId,
        address indexed from,
        address indexed to
    );

    event BondRedeemed(
        uint256 indexed bondId,
        address indexed owner,
        uint256 faceValue,
        uint256 interestEarned,
        uint256 totalPayment
    );

    // ============ Setup ============

    function setUp() external {
        // Initialize addresses
        owner = address(this);
        alice = makeAddr("alice");
        bob = makeAddr("bob");
        carol = makeAddr("carol");

        // Deploy TRG first (GOV depends on it)
        trg = new TRG(0);  // 0 initial supply, will mint as needed

        // Deploy GOV with TRG address
        gov = new GOV(address(trg));

        // Mint TRG to contract for redemptions
        // Initial: 10,000 TRG to cover all test redemptions
        trg.mint(address(gov), 10000e18);
    }

    // ============ Deployment Tests ============

    function test_deployment_initializes_correctly() external view {
        assertEq(address(gov.trgToken()), address(trg), "TRG address should be set");
        assertEq(gov.owner(), owner, "Owner should be this contract");
        assertEq(gov.getNextBondId(), 1, "First bond ID should be 1");
        assertEq(gov.totalBondsIssued(), 0, "Should have 0 bonds initially");
    }

    function test_deployment_requires_valid_trg_address() external {
        vm.expectRevert("Invalid TRG token address");
        new GOV(address(0));
    }

    // ============ issueBond Tests ============

    function test_issueBond_success_creates_bond() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);

        assertEq(bondId, 1, "First bond should have ID 1");
        assertEq(gov.totalBondsIssued(), 1, "Should have 1 bond issued");
        assertEq(gov.getNextBondId(), 2, "Next bond ID should be 2");

        // Verify bond data
        (uint256 id, address bondOwner, uint256 faceValue,,,,,,) = gov.getBondDetails(bondId);
        assertEq(id, 1, "Bond ID should be 1");
        assertEq(bondOwner, alice, "Bond owner should be alice");
        assertEq(faceValue, FACE_VALUE_1000, "Face value should match");
    }

    function test_issueBond_increments_bond_ids() external {
        uint256 bond1 = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);
        uint256 bond2 = gov.issueBond(bob, FACE_VALUE_500, INTEREST_RATE_3_PERCENT, MATURITY_BLOCKS_AHEAD);
        uint256 bond3 = gov.issueBond(carol, FACE_VALUE_2000, INTEREST_RATE_10_PERCENT, MATURITY_BLOCKS_AHEAD);

        assertEq(bond1, 1, "First bond ID should be 1");
        assertEq(bond2, 2, "Second bond ID should be 2");
        assertEq(bond3, 3, "Third bond ID should be 3");
        assertEq(gov.totalBondsIssued(), 3, "Should have 3 bonds");
    }

    function test_issueBond_sets_correct_maturity_block() external {
        uint256 blockBefore = block.number;
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);
        uint256 blockAfter = block.number;

        (,,,,,,uint256 maturityBlock,,) = gov.getBondDetails(bondId);

        // Maturity should be blockBefore/blockAfter + MATURITY_BLOCKS_AHEAD
        assertTrue(
            maturityBlock == blockBefore + MATURITY_BLOCKS_AHEAD ||
            maturityBlock == blockAfter + MATURITY_BLOCKS_AHEAD,
            "Maturity block should be current block + ahead"
        );
    }

    function test_issueBond_only_owner_can_issue() external {
        vm.prank(alice);
        vm.expectRevert("Only owner can issue bonds");
        gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);
    }

    function test_issueBond_requires_nonzero_address() external {
        vm.expectRevert("Cannot issue to zero address");
        gov.issueBond(address(0), FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);
    }

    function test_issueBond_requires_positive_face_value() external {
        vm.expectRevert("Face value must be positive");
        gov.issueBond(alice, 0, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);
    }

    function test_issueBond_requires_interest_rate_lte_100_percent() external {
        vm.expectRevert("Interest rate cannot exceed 100%");
        gov.issueBond(alice, FACE_VALUE_1000, 10001, MATURITY_BLOCKS_AHEAD); // 100.01%
    }

    function test_issueBond_requires_future_maturity() external {
        vm.expectRevert("Maturity must be in future");
        gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 0);
    }

    function test_issueBond_emits_event() external {
        vm.expectEmit(true, true, false, true);
        emit BondIssued(1, alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, block.number + MATURITY_BLOCKS_AHEAD);

        gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);
    }

    // ============ getInterestOwed Tests ============

    function test_getInterestOwed_calculates_correctly_5_percent() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, MATURITY_BLOCKS_AHEAD);

        // Interest = (1000e18 * 500) / 10000 = 50e18
        uint256 interest = gov.getInterestOwed(bondId);
        assertEq(interest, 50e18, "5% of 1000 should be 50");
    }

    function test_getInterestOwed_calculates_correctly_3_percent() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_500, INTEREST_RATE_3_PERCENT, MATURITY_BLOCKS_AHEAD);

        // Interest = (500e18 * 300) / 10000 = 15e18
        uint256 interest = gov.getInterestOwed(bondId);
        assertEq(interest, 15e18, "3% of 500 should be 15");
    }

    function test_getInterestOwed_calculates_correctly_10_percent() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_2000, INTEREST_RATE_10_PERCENT, MATURITY_BLOCKS_AHEAD);

        // Interest = (2000e18 * 1000) / 10000 = 200e18
        uint256 interest = gov.getInterestOwed(bondId);
        assertEq(interest, 200e18, "10% of 2000 should be 200");
    }

    function test_getInterestOwed_nonexistent_bond_reverts() external {
        vm.expectRevert("Bond does not exist");
        gov.getInterestOwed(999);
    }

    // ============ isBondMatured Tests ============

    function test_isBondMatured_returns_false_before_maturity() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        bool isMature = gov.isBondMatured(bondId);
        assertFalse(isMature, "Bond should not be mature yet");
    }

    function test_isBondMatured_returns_true_at_maturity_block() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        // Fast forward 10 blocks
        vm.roll(block.number + 10);

        bool isMature = gov.isBondMatured(bondId);
        assertTrue(isMature, "Bond should be mature at maturity block");
    }

    function test_isBondMatured_returns_true_after_maturity_block() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        // Fast forward 15 blocks (past maturity)
        vm.roll(block.number + 15);

        bool isMature = gov.isBondMatured(bondId);
        assertTrue(isMature, "Bond should be mature after maturity block");
    }

    function test_isBondMatured_nonexistent_bond_reverts() external {
        vm.expectRevert("Bond does not exist");
        gov.isBondMatured(999);
    }

    // ============ redeemBond Tests ============

    function test_redeemBond_success_transfers_principal_and_interest() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        // Fast forward past maturity
        vm.roll(block.number + 11);

        // Redeem as alice
        vm.prank(alice);
        uint256 payment = gov.redeemBond(bondId);

        // Check payment = principal + interest = 1000 + 50 = 1050
        assertEq(payment, 1050e18, "Payment should be principal + interest");

        // Check alice received TRG
        assertEq(trg.balanceOf(alice), 1050e18, "Alice should receive 1050 TRG");
    }

    function test_redeemBond_marks_bond_as_redeemed() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        vm.roll(block.number + 11);

        vm.prank(alice);
        gov.redeemBond(bondId);

        (,,,,,,,, bool redeemed) = gov.getBondDetails(bondId);
        assertTrue(redeemed, "Bond should be marked as redeemed");
    }

    function test_redeemBond_emits_event() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        vm.roll(block.number + 11);

        vm.prank(alice);
        vm.expectEmit(true, true, false, true);
        emit BondRedeemed(bondId, alice, FACE_VALUE_1000, 50e18, 1050e18);
        gov.redeemBond(bondId);
    }

    function test_redeemBond_fails_before_maturity() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        vm.prank(alice);
        vm.expectRevert("Bond has not matured yet");
        gov.redeemBond(bondId);
    }

    function test_redeemBond_fails_if_not_owner() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        vm.roll(block.number + 11);

        // Try to redeem as bob (not owner)
        vm.prank(bob);
        vm.expectRevert("Only bond owner can redeem");
        gov.redeemBond(bondId);
    }

    function test_redeemBond_fails_if_already_redeemed() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        vm.roll(block.number + 11);

        // First redemption succeeds
        vm.prank(alice);
        gov.redeemBond(bondId);

        // Second redemption fails
        vm.prank(alice);
        vm.expectRevert("Bond has already been redeemed");
        gov.redeemBond(bondId);
    }

    function test_redeemBond_fails_if_bond_not_exist() external {
        vm.expectRevert("Bond does not exist");
        gov.redeemBond(999);
    }

    // ============ transferBond Tests ============

    function test_transferBond_success_changes_owner() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        // Alice transfers to bob
        vm.prank(alice);
        gov.transferBond(bondId, bob);

        (, address newOwner,,,,,,,) = gov.getBondDetails(bondId);
        assertEq(newOwner, bob, "Bond owner should be bob after transfer");
    }

    function test_transferBond_new_owner_can_redeem() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        // Alice transfers to bob
        vm.prank(alice);
        gov.transferBond(bondId, bob);

        // Fast forward past maturity
        vm.roll(block.number + 11);

        // Bob (new owner) can redeem
        vm.prank(bob);
        uint256 payment = gov.redeemBond(bondId);

        assertEq(payment, 1050e18, "Bob should receive payment as new owner");
        assertEq(trg.balanceOf(bob), 1050e18, "Bob should have TRG");
    }

    function test_transferBond_emits_event() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        vm.prank(alice);
        vm.expectEmit(true, true, true, false);
        emit BondTransferred(bondId, alice, bob);
        gov.transferBond(bondId, bob);
    }

    function test_transferBond_fails_if_not_owner() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        vm.prank(bob);
        vm.expectRevert("Only bond owner can transfer");
        gov.transferBond(bondId, carol);
    }

    function test_transferBond_fails_to_zero_address() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        vm.prank(alice);
        vm.expectRevert("Cannot transfer to zero address");
        gov.transferBond(bondId, address(0));
    }

    function test_transferBond_fails_if_already_redeemed() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        vm.roll(block.number + 11);

        // Alice redeems the bond
        vm.prank(alice);
        gov.redeemBond(bondId);

        // Try to transfer redeemed bond
        vm.prank(alice);
        vm.expectRevert("Cannot transfer redeemed bond");
        gov.transferBond(bondId, bob);
    }

    function test_transferBond_fails_if_bond_not_exist() external {
        vm.expectRevert("Bond does not exist");
        gov.transferBond(999, bob);
    }

    // ============ getBond Tests ============

    function test_getBond_returns_correct_data() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        (GOV.Bond memory bond) = gov.getBond(bondId);

        assertEq(bond.id, 1, "Bond ID should match");
        assertEq(bond.owner, alice, "Bond owner should match");
        assertEq(bond.faceValue, FACE_VALUE_1000, "Face value should match");
        assertEq(bond.interestRate, INTEREST_RATE_5_PERCENT, "Interest rate should match");
        assertFalse(bond.redeemed, "Bond should not be redeemed initially");
    }

    function test_getBond_fails_if_not_exist() external {
        vm.expectRevert("Bond does not exist");
        gov.getBond(999);
    }

    // ============ getBondDetails Tests ============

    function test_getBondDetails_returns_all_information() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        (
            uint256 id,
            address bondOwner,
            uint256 faceValue,
            uint256 interestRate,
            uint256 interestOwed,
            uint256 totalValue,
            uint256 maturityBlock,
            bool isMature,
            bool redeemed
        ) = gov.getBondDetails(bondId);

        assertEq(id, 1, "ID should be 1");
        assertEq(bondOwner, alice, "Owner should be alice");
        assertEq(faceValue, FACE_VALUE_1000, "Face value should be 1000");
        assertEq(interestRate, INTEREST_RATE_5_PERCENT, "Interest rate should be 5%");
        assertEq(interestOwed, 50e18, "Interest owed should be 50");
        assertEq(totalValue, 1050e18, "Total value should be 1050");
        assertTrue(maturityBlock > block.number, "Maturity block should be in future");
        assertFalse(isMature, "Should not be mature initially");
        assertFalse(redeemed, "Should not be redeemed initially");
    }

    function test_getBondDetails_fails_if_not_exist() external {
        vm.expectRevert("Bond does not exist");
        gov.getBondDetails(999);
    }

    // ============ getBlocksUntilMaturity Tests ============

    function test_getBlocksUntilMaturity_returns_correct_blocks() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        int256 blocksRemaining = gov.getBlocksUntilMaturity(bondId);

        // Should be approximately 100 blocks
        assertTrue(
            blocksRemaining >= 98 && blocksRemaining <= 100,
            "Should have ~100 blocks remaining"
        );
    }

    function test_getBlocksUntilMaturity_decreases_as_blocks_pass() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 100);

        int256 before = gov.getBlocksUntilMaturity(bondId);

        vm.roll(block.number + 10);

        int256 afterRoll = gov.getBlocksUntilMaturity(bondId);

        assertEq(afterRoll, before - 10, "Blocks should decrease by 10");
    }

    function test_getBlocksUntilMaturity_returns_zero_after_maturity() external {
        uint256 bondId = gov.issueBond(alice, FACE_VALUE_1000, INTEREST_RATE_5_PERCENT, 10);

        vm.roll(block.number + 15);

        int256 blocksRemaining = gov.getBlocksUntilMaturity(bondId);

        assertEq(blocksRemaining, 0, "Should return 0 after maturity");
    }

    function test_getBlocksUntilMaturity_fails_if_not_exist() external {
        vm.expectRevert("Bond does not exist");
        gov.getBlocksUntilMaturity(999);
    }
}
