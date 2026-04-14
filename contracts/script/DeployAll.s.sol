// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/Vault.sol";
import "../src/TRG.sol";
import "../src/CLV.sol";
import "../src/ROO.sol";
import "../src/GOV.sol";

/**
 * @title DeployVault
 * @dev Deployment script for Vault contract (Asset custody)
 * 
 * Vault holds custody of all user assets (TRG, CLV, ROO, GOV bonds).
 * Only the owner (backend API) can authorize withdrawals.
 * 
 * Usage:
 * - Local: forge script script/DeployVault.s.sol --rpc-url http://localhost:8545 --broadcast
 */
contract DeployVault is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        Vault vault = new Vault();
        
        console.log("Vault deployed at:", address(vault));
        console.log("Owner (Backend):", msg.sender);
        
        vm.stopBroadcast();
    }
}

/**
 * @title DeployAll
 * @dev Master deployment script - deploys all 5 contracts in order
 * 
 * Deployment order:
 * 1. TRG (no dependencies)
 * 2. CLV (depends on TRG)
 * 3. ROO (depends on TRG)
 * 4. GOV (depends on TRG)
 * 5. Vault (holds all tokens)
 * 
 * Usage:
 * forge script script/DeployVault.s.sol:DeployAll --rpc-url http://localhost:8545 --broadcast
 */
contract DeployAll is Script {
    uint256 constant TRG_INITIAL_SUPPLY = 4000e18;
    uint256 constant CLV_INITIAL_SUPPLY = 100e18;
    uint256 constant ROO_INITIAL_SUPPLY = 100e18;
    
    address constant AYA = address(0x1111111111111111111111111111111111111111);
    address constant BEATRIZ = address(0x2222222222222222222222222222222222222222);
    
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        // 1. Deploy TRG first
        console.log("\n=== DEPLOYING TRG ===");
        TRG trg = new TRG(TRG_INITIAL_SUPPLY);
        console.log(" TRG deployed at:", address(trg));
        console.log("  Supply: 4,000 TRG");
        
        // 2. Deploy CLV (needs TRG)
        console.log("\n=== DEPLOYING CLV ===");
        CLV clv = new CLV(address(trg), CLV_INITIAL_SUPPLY);
        console.log(" CLV deployed at:", address(clv));
        console.log("  Supply: 100 CLV");
        
        // Distribute CLV
        clv.transfer(AYA, 10e18);
        clv.transfer(BEATRIZ, 0);
        console.log("  Distributed: Aya=10, Beatriz=0");
        
        // 3. Deploy ROO (needs TRG)
        console.log("\n=== DEPLOYING ROO ===");
        ROO roo = new ROO(address(trg), ROO_INITIAL_SUPPLY);
        console.log(" ROO deployed at:", address(roo));
        console.log("  Supply: 100 ROO");
        
        // Distribute ROO
        roo.transfer(AYA, 0);
        roo.transfer(BEATRIZ, 20e18);
        console.log("  Distributed: Aya=0, Beatriz=20");
        
        // 4. Deploy GOV (needs TRG)
        console.log("\n=== DEPLOYING GOV ===");
        GOV gov = new GOV(address(trg));
        console.log(" GOV deployed at:", address(gov));
        console.log("  No initial bonds (bonds issued on-demand)");
        
        // 5. Deploy Vault
        console.log("\n=== DEPLOYING VAULT ===");
        Vault vault = new Vault();
        console.log("[OK] Vault deployed at:", address(vault));
        console.log("  Ready to receive asset deposits");
        
        // Print summary
        console.log("\n=== DEPLOYMENT COMPLETE ===");
        console.log("TRG:", address(trg));
        console.log("CLV:", address(clv));
        console.log("ROO:", address(roo));
        console.log("GOV:", address(gov));
        console.log("Vault:", address(vault));
        console.log("\nDeploy wallet:", msg.sender);
        console.log("Chain ID:", block.chainid);
        console.log("Block number:", block.number);
        
        vm.stopBroadcast();
    }
}
