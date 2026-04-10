// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/TRG.sol";

/**
 * @title DeployTRG
 * @dev Deployment script for TRG token
 * 
 * Usage:
 * - Local deployment: forge script script/DeployTRG.s.sol --rpc-url http://localhost:8545 --broadcast
 * - Testnet: forge script script/DeployTRG.s.sol --rpc-url <RPC_URL> --broadcast --verify
 */
contract DeployTRG is Script {
    // Initial supply: 4000 TRG (in wei, so 4000 * 10^18)
    uint256 constant INITIAL_SUPPLY = 4000e18;

    function run() external {
        // Get private key from environment
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Start broadcasting transactions
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy TRG
        TRG trg = new TRG(INITIAL_SUPPLY);
        
        // Log deployment info
        console.log("TRG Token deployed at:", address(trg));
        console.log("Initial supply (wei):", INITIAL_SUPPLY);
        console.log("Initial supply (TRG):", INITIAL_SUPPLY / 1e18);
        console.log("Owner:", msg.sender);
        
        vm.stopBroadcast();
    }
}

/**
 * @title DeployTRGWithDistribution
 * @dev Deployment script with automatic initial distribution
 * 
 * Distributes tokens according to specification:
 * - Creator (deployer): 3,650 TRG
 * - Aya: 200 TRG
 * - Beatriz: 150 TRG
 */
contract DeployTRGWithDistribution is Script {
    // Total supply
    uint256 constant INITIAL_SUPPLY = 4000e18;
    
    // Distribution amounts
    uint256 constant AYA_AMOUNT = 200e18;
    uint256 constant BEATRIZ_AMOUNT = 150e18;
    uint256 constant CREATOR_AMOUNT = 3650e18;  // 4000 - 200 - 150
    
    // Recipient addresses (update these before deployment)
    address constant AYA = 0x0000000000000000000000000000000000000001;      // TODO: Replace with actual Aya address
    address constant BEATRIZ = 0x0000000000000000000000000000000000000002;  // TODO: Replace with actual Beatriz address

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        // 1. Deploy TRG with initial supply
        TRG trg = new TRG(INITIAL_SUPPLY);
        console.log("TRG deployed at:", address(trg));
        console.log("Deployer initial balance:", trg.balanceOf(msg.sender) / 1e18, "TRG");
        
        // 2. Distribute to Aya
        if (AYA != address(0)) {
            trg.transfer(AYA, AYA_AMOUNT);
            console.log("Transferred", AYA_AMOUNT / 1e18, "TRG to Aya");
        }
        
        // 3. Distribute to Beatriz
        if (BEATRIZ != address(0)) {
            trg.transfer(BEATRIZ, BEATRIZ_AMOUNT);
            console.log("Transferred", BEATRIZ_AMOUNT / 1e18, "TRG to Beatriz");
        }
        
        // 4. Log final balances
        console.log("\n=== Final Balances ===");
        console.log("Creator balance:", trg.balanceOf(msg.sender) / 1e18, "TRG");
        if (AYA != address(0)) console.log("Aya balance:", trg.balanceOf(AYA) / 1e18, "TRG");
        if (BEATRIZ != address(0)) console.log("Beatriz balance:", trg.balanceOf(BEATRIZ) / 1e18, "TRG");
        console.log("Total supply:", trg.totalSupply() / 1e18, "TRG");
        
        vm.stopBroadcast();
    }
}

/**
 * @title MintTRG
 * @dev Script to mint additional TRG tokens
 * 
 * Usage:
 * PRIVATE_KEY=<key> TARGET=<address> AMOUNT=<wei> forge script script/DeployTRG.s.sol:MintTRG --rpc-url http://localhost:8545 --broadcast
 */
contract MintTRG is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address trgAddress = vm.envAddress("TRG_ADDRESS");
        address targetAddress = vm.envAddress("TARGET");
        uint256 amount = vm.envUint("AMOUNT");
        
        vm.startBroadcast(deployerPrivateKey);
        
        TRG trg = TRG(trgAddress);
        trg.mint(targetAddress, amount);
        
        console.log("Minted", amount / 1e18, "TRG to", targetAddress);
        console.log("New total supply:", trg.totalSupply() / 1e18, "TRG");
        
        vm.stopBroadcast();
    }
}

/**
 * @title BurnTRG
 * @dev Script to burn TRG tokens
 * 
 * Usage:
 * PRIVATE_KEY=<key> TRG_ADDRESS=<address> AMOUNT=<wei> forge script script/DeployTRG.s.sol:BurnTRG --rpc-url http://localhost:8545 --broadcast
 */
contract BurnTRG is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address trgAddress = vm.envAddress("TRG_ADDRESS");
        uint256 amount = vm.envUint("AMOUNT");
        
        vm.startBroadcast(deployerPrivateKey);
        
        TRG trg = TRG(trgAddress);
        trg.burn(amount);
        
        console.log("Burned", amount / 1e18, "TRG");
        console.log("New total supply:", trg.totalSupply() / 1e18, "TRG");
        
        vm.stopBroadcast();
    }
}
