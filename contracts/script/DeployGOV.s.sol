// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/GOV.sol";
import "../src/TRG.sol";

/**
 * @title DeployGOV
 * @dev Deployment script for GOV contract (Conventional Bonds)
 * 
 * GOV manages government/corporate bonds with fixed interest rates.
 * Each bond is unique (serialized) with:
 * - Fixed principal amount (TRG)
 * - Fixed interest rate (basis points, 10000 = 100%)
 * - Maturity date (block-based)
 * - Owner tracking
 * 
 * Usage:
 * - Local: forge script script/DeployGOV.s.sol --rpc-url http://localhost:8545 --broadcast
 */
contract DeployGOV is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address trgAddress = vm.envAddress("TRG_ADDRESS");
        
        vm.startBroadcast(deployerPrivateKey);
        
        GOV gov = new GOV(trgAddress);
        
        console.log("GOV Contract deployed at:", address(gov));
        console.log("TRG Reference:", trgAddress);
        console.log("Owner:", msg.sender);
        
        vm.stopBroadcast();
    }
    
    // Alternative: Deploy with TRG address parameter
    function run(address trgAddress) external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        GOV gov = new GOV(trgAddress);
        
        console.log("GOV Contract deployed at:", address(gov));
        console.log("TRG Reference:", trgAddress);
        
        vm.stopBroadcast();
    }
}

/**
 * @title DeployGOVWithBonds
 * @dev Deploy GOV and issue initial bonds
 * 
 * Specification (from project requirements):
 * - 20 bonds total, each 200 TRG principal
 * - 10% fixed interest rate
 * - 1 year maturity (approximated as 50,000 blocks)
 */
contract DeployGOVWithBonds is Script {
    // Bond parameters
    uint256 constant BOND_PRINCIPAL = 200e18;        // 200 TRG per bond
    uint256 constant BOND_INTEREST_RATE = 1000;      // 10% (1000 basis points)
    uint256 constant MATURITY_BLOCKS = 50000;        // ~1 year at 12s/block
    uint256 constant TOTAL_BONDS = 20;
    
    address constant AYA = address(0x1111111111111111111111111111111111111111);
    address constant BEATRIZ = address(0x2222222222222222222222222222222222222222);
    
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address trgAddress = vm.envAddress("TRG_ADDRESS");
        
        vm.startBroadcast(deployerPrivateKey);
        
        GOV gov = new GOV(trgAddress);
        
        // Issue bonds: 2 to Aya, 5 to Beatriz (per spec)
        for (uint i = 0; i < 2; i++) {
            gov.issueBond(AYA, BOND_PRINCIPAL, BOND_INTEREST_RATE, MATURITY_BLOCKS);
        }
        
        for (uint i = 0; i < 5; i++) {
            gov.issueBond(BEATRIZ, BOND_PRINCIPAL, BOND_INTEREST_RATE, MATURITY_BLOCKS);
        }
        
        console.log("GOV Contract deployed at:", address(gov));
        console.log("Bonds issued for Aya: 2");
        console.log("Bonds issued for Beatriz: 5");
        console.log("Total bonds issued: 7 of 20");
        
        vm.stopBroadcast();
    }
}
