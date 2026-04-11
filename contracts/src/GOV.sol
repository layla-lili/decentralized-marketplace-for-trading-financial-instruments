// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "../lib/forge-std/src/interfaces/IERC20.sol";

/**
 * @title GOV - Conventional Bond Contract
 * @dev Serialized bonds with fixed interest rate and maturity date
 * 
 * Bond Characteristics:
 * - Each bond is unique (serialized) with its own ID
 * - Fixed face value and interest rate set at issuance
 * - Interest paid at maturity (not periodic)
 * - Maturity determined by block number
 * - Denominated in TRG (stablecoin)
 * - Can be transferred between owners
 * 
 * Financial Model:
 * - Interest = (faceValue * interestRate) / 10000
 * - Example: $1000 bond at 5% (500) = $50 interest
 * - Redemption: faceValue + interest = $1050 in TRG
 */

contract GOV {
    // ============ State Variables ============

    /// @dev Reference to TRG stablecoin for bond settlement
    IERC20 public trgToken;

    /// @dev Owner who can issue new bonds
    address public owner;

    /// @dev Counter for unique bond IDs (increments with each issuance)
    uint256 private bondCounter;

    /// @dev Bond structure - each bond is unique
    struct Bond {
        uint256 id;                  // Unique identifier (1, 2, 3, ...)
        address owner;               // Current owner (can be transferred)
        uint256 faceValue;          // Principal amount (in TRG wei)
        uint256 interestRate;       // Rate in basis points (500 = 5.00%)
        uint256 maturityBlock;      // Block number when bond matures
        bool redeemed;              // Prevents double-redemption
    }

    /// @dev Mapping from bond ID to bond data
    mapping(uint256 => Bond) public bonds;

    /// @dev Total bonds issued (for tracking)
    uint256 public totalBondsIssued;

    // ============ Events ============

    /// @dev Emitted when a new bond is issued
    event BondIssued(
        uint256 indexed bondId,
        address indexed issuedTo,
        uint256 faceValue,
        uint256 interestRate,
        uint256 maturityBlock
    );

    /// @dev Emitted when bond is transferred to new owner
    event BondTransferred(
        uint256 indexed bondId,
        address indexed from,
        address indexed to
    );

    /// @dev Emitted when bond is redeemed for principal + interest
    event BondRedeemed(
        uint256 indexed bondId,
        address indexed owner,
        uint256 faceValue,
        uint256 interestEarned,
        uint256 totalPayment
    );

    // ============ Constructor ============

    /// @param _trgToken Address of TRG stablecoin contract
    constructor(address _trgToken) {
        require(_trgToken != address(0), "Invalid TRG token address");
        trgToken = IERC20(_trgToken);
        owner = msg.sender;
        bondCounter = 1; // Start IDs at 1, not 0
    }

    // ============ Modifiers ============

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can issue bonds");
        _;
    }

    modifier bondExists(uint256 bondId) {
        require(bonds[bondId].owner != address(0), "Bond does not exist");
        _;
    }

    // ============ Core Functions ============

    /**
     * @dev Issue a new bond to recipient
     * 
     * @param to Address receiving the bond
     * @param faceValue Principal amount (in TRG wei)
     * @param interestRate Interest rate in basis points (500 = 5.00%, 1000 = 10.00%)
     * @param maturityBlocksAhead Number of blocks until maturity
     * @return bondId Unique ID of the newly issued bond
     * 
     * Example:
     *   faceValue = 1000e18 (1000 TRG)
     *   interestRate = 500 (5%)
     *   maturityBlocksAhead = 100000 (~16 days on Ethereum)
     *   
     *   Result: Bond ID 1 created, matures at block (current + 100000)
     */
    function issueBond(
        address to,
        uint256 faceValue,
        uint256 interestRate,
        uint256 maturityBlocksAhead
    ) external onlyOwner returns (uint256) {
        require(to != address(0), "Cannot issue to zero address");
        require(faceValue > 0, "Face value must be positive");
        require(interestRate <= 10000, "Interest rate cannot exceed 100%");
        require(maturityBlocksAhead > 0, "Maturity must be in future");

        uint256 bondId = bondCounter;
        uint256 maturityBlock = block.number + maturityBlocksAhead;

        // Create new bond
        bonds[bondId] = Bond({
            id: bondId,
            owner: to,
            faceValue: faceValue,
            interestRate: interestRate,
            maturityBlock: maturityBlock,
            redeemed: false
        });

        bondCounter++;
        totalBondsIssued++;

        emit BondIssued(bondId, to, faceValue, interestRate, maturityBlock);
        return bondId;
    }

    /**
     * @dev Check if a bond has reached maturity
     * 
     * @param bondId ID of the bond to check
     * @return true if current block >= maturityBlock
     */
    function isBondMatured(uint256 bondId) external view bondExists(bondId) returns (bool) {
        return block.number >= bonds[bondId].maturityBlock;
    }

    /**
     * @dev Calculate interest owed on a bond
     * 
     * Formula: (faceValue * interestRate) / 10000
     * 
     * Example:
     *   faceValue = 1000e18 (1000 TRG)
     *   interestRate = 500 (5%)
     *   interest = (1000e18 * 500) / 10000 = 50e18 (50 TRG)
     * 
     * @param bondId ID of the bond
     * @return interestOwed Amount of interest in TRG wei
     */
    function getInterestOwed(uint256 bondId) external view bondExists(bondId) returns (uint256) {
        Bond memory bond = bonds[bondId];
        return (bond.faceValue * bond.interestRate) / 10000;
    }

    /**
     * @dev Redeem a bond for TRG (principal + interest)
     * 
     * Requirements:
     * - Bond must exist
     * - Current block >= maturityBlock
     * - Bond not already redeemed
     * - Caller must be bond owner
     * - Contract must have sufficient TRG balance
     * 
     * Transfer Amount: faceValue + interest
     * 
     * @param bondId ID of the bond to redeem
     * @return totalPayment Total TRG transferred (principal + interest)
     */
    function redeemBond(uint256 bondId) external bondExists(bondId) returns (uint256) {
        // STEP 1: Load bond into memory (1 storage read, then use memory)
        Bond memory bond = bonds[bondId];

        // STEP 2: Verify caller is the bond owner
        require(msg.sender == bond.owner, "Only bond owner can redeem");

        // STEP 3: Verify bond has reached maturity
        require(block.number >= bond.maturityBlock, "Bond has not matured yet");

        // STEP 4: Verify bond not already redeemed (prevents double-redemption)
        require(!bond.redeemed, "Bond has already been redeemed");

        // STEP 5: Calculate interest owed
        uint256 interestOwed = (bond.faceValue * bond.interestRate) / 10000;

        // STEP 6: Calculate total payment
        uint256 totalPayment = bond.faceValue + interestOwed;

        // STEP 7: Mark bond as redeemed (effects before interactions)
        bonds[bondId].redeemed = true;

        // STEP 8: Transfer TRG to caller
        require(
            trgToken.transfer(msg.sender, totalPayment),
            "TRG transfer failed"
        );

        // STEP 9: Emit event
        emit BondRedeemed(
            bondId,
            msg.sender,
            bond.faceValue,
            interestOwed,
            totalPayment
        );

        // STEP 10: Return total payment
        return totalPayment;
    }

    /**
     * @dev Transfer bond ownership to another address
     * 
     * Allows bond owners to trade/transfer their bonds to others
     * 
     * Requirements:
     * - Bond must exist
     * - Caller must be current owner
     * - Recipient cannot be zero address
     * - Bond must not already be redeemed
     * 
     * @param bondId ID of the bond to transfer
     * @param to Address to transfer bond to
     */
    function transferBond(uint256 bondId, address to) external bondExists(bondId) {
        // STEP 1: Load bond into memory
        Bond memory bond = bonds[bondId];

        // STEP 2: Verify caller is the current owner
        require(msg.sender == bond.owner, "Only bond owner can transfer");

        // STEP 3: Verify recipient is not zero address
        require(to != address(0), "Cannot transfer to zero address");

        // STEP 4: Verify bond not already redeemed
        require(!bond.redeemed, "Cannot transfer redeemed bond");

        // STEP 5: Update owner
        bonds[bondId].owner = to;

        // STEP 6: Emit event
        emit BondTransferred(bondId, msg.sender, to);
    }

    // ============ View Functions ============

    /**
     * @dev Get complete bond data
     * 
     * @param bondId ID of the bond
     * @return Bond structure with all details
     */
    function getBond(uint256 bondId) external view bondExists(bondId) returns (Bond memory) {
        return bonds[bondId];
    }

    /**
     * @dev Get all details for a bond (combined view)
     * 
     * @param bondId ID of the bond
     * @return id Bond identifier
     * @return bondOwner Current owner address
     * @return faceValue Principal amount
     * @return interestRate Rate in basis points
     * @return interestOwed Calculated interest
     * @return totalValue Total redeem value (face + interest)
     * @return maturityBlock Block when bond matures
     * @return isMature Whether bond is mature
     * @return hasRedeemed Whether bond has been redeemed
     */
    function getBondDetails(uint256 bondId)
        external
        view
        bondExists(bondId)
        returns (
            uint256 id,
            address bondOwner,
            uint256 faceValue,
            uint256 interestRate,
            uint256 interestOwed,
            uint256 totalValue,
            uint256 maturityBlock,
            bool isMature,
            bool hasRedeemed
        )
    {
        Bond memory bond = bonds[bondId];
        uint256 interest = (bond.faceValue * bond.interestRate) / 10000;

        return (
            bond.id,
            bond.owner,
            bond.faceValue,
            bond.interestRate,
            interest,
            bond.faceValue + interest,
            bond.maturityBlock,
            block.number >= bond.maturityBlock,
            bond.redeemed
        );
    }

    /**
     * @dev Get number of bonds currently issued
     * @return Current bond counter (next bond ID)
     */
    function getNextBondId() external view returns (uint256) {
        return bondCounter;
    }

    /**
     * @dev Get blocks remaining until maturity
     * @param bondId ID of the bond
     * @return Blocks remaining (0 if mature or expired)
     */
    function getBlocksUntilMaturity(uint256 bondId) external view bondExists(bondId) returns (int256) {
        int256 remaining = int256(bonds[bondId].maturityBlock) - int256(block.number);
        return remaining > 0 ? remaining : int256(0);
    }
}
