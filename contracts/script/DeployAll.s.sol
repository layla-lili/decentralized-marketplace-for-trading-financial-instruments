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
 * QBFT Network Deployment:
 * PRIVATE_KEY=0x1111111111111111111111111111111111111111111111111111111111111111 \
 * forge script script/DeployAll.s.sol:DeployAll \
 *   --rpc-url qbft \
 *   --broadcast
 * 
 * Alice RPC:     http://localhost:8001 (validator)
 * Elena RPC:     http://localhost:8005 (recommended for deployments)
 * Chain ID:      31337 (QBFT private network)
 */
contract DeployAll is Script {
    uint256 constant TRG_INITIAL_SUPPLY = 4000e18;
    uint256 constant CLV_INITIAL_SUPPLY = 100e18;
    uint256 constant ROO_INITIAL_SUPPLY = 100e18;
    
    address constant AYA = address(0x1111111111111111111111111111111111111111);
    address constant BEATRIZ = address(0x2222222222222222222222222222222222222222);
    
    function run() external {
        // Get deployer private key from environment
        // For QBFT: use Alice's key 0x1111111111111111111111111111111111111111111111111111111111111111
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);
        
        console.log("\n========================================");
        console.log("   FINANCIAL INSTRUMENTS DEPLOYMENT");
        console.log("========================================");
        console.log("\nNetwork Configuration:");
        console.log("  Chain ID:      ", block.chainid);
        console.log("  Block Number:  ", block.number);
        console.log("  Deployer:      ", deployer);
        console.log("  ETH Balance:   ", deployer.balance / 1e18, "ETH\n");
        
        vm.startBroadcast(deployerPrivateKey);
        
        // 1. Deploy TRG first
        console.log("========================================");
        console.log("STEP 1/5: Deploying TRG (Treasury)");
        console.log("========================================");
        TRG trg = new TRG(TRG_INITIAL_SUPPLY);
        console.log("  [OK] TRG deployed at:   ", address(trg));
        console.log("  [OK] Initial Supply:    ", TRG_INITIAL_SUPPLY / 1e18, "TRG\n");
        
        // 2. Deploy CLV (needs TRG)
        console.log("========================================");
        console.log("STEP 2/5: Deploying CLV (Climate)");
        console.log("========================================");
        CLV clv = new CLV(address(trg), CLV_INITIAL_SUPPLY);
        console.log("  [OK] CLV deployed at:   ", address(clv));
        console.log("  [OK] Initial Supply:    ", CLV_INITIAL_SUPPLY / 1e18, "CLV");
        
        // Distribute CLV
        clv.transfer(AYA, 10e18);
        console.log("  [OK] Distribution:      Aya=10 CLV\n");
        
        // 3. Deploy ROO (needs TRG)
        console.log("========================================");
        console.log("STEP 3/5: Deploying ROO (Resources)");
        console.log("========================================");
        ROO roo = new ROO(address(trg), ROO_INITIAL_SUPPLY);
        console.log("  [OK] ROO deployed at:   ", address(roo));
        console.log("  [OK] Initial Supply:    ", ROO_INITIAL_SUPPLY / 1e18, "ROO");
        
        // Distribute ROO
        roo.transfer(BEATRIZ, 20e18);
        console.log("  [OK] Distribution:      Beatriz=20 ROO\n");
        
        // 4. Deploy GOV (needs TRG)
        console.log("========================================");
        console.log("STEP 4/5: Deploying GOV (Governance)");
        console.log("========================================");
        GOV gov = new GOV(address(trg));
        console.log("  [OK] GOV deployed at:   ", address(gov));
        console.log("  [OK] Status:            Bonds issued on-demand\n");
        
        // 5. Deploy Vault
        console.log("========================================");
        console.log("STEP 5/5: Deploying Vault (Custody)");
        console.log("========================================");
        Vault vault = new Vault();
        console.log("  [OK] Vault deployed at: ", address(vault));
        console.log("  [OK] Status:            Ready for deposits\n");
        
        // Print summary
        console.log("========================================");
        console.log("   DEPLOYMENT SUCCESSFUL!");
        console.log("========================================");
        console.log("\nContract Addresses:");
        console.log("  TRG:   ", address(trg));
        console.log("  CLV:   ", address(clv));
        console.log("  ROO:   ", address(roo));
        console.log("  GOV:   ", address(gov));
        console.log("  VAULT: ", address(vault));
        console.log("\nDeployer: ", deployer);
        console.log("Status:   Ready for testing\n");
        
        vm.stopBroadcast();
    }
}
