// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/ROO.sol";
import "../src/TRG.sol";

/**
 * @title DeployROO
 * @dev Deployment script for ROO token (Rooibos Limited shares)
 * 
 * ROO is an ERC20 token representing shares in Rooibos Limited.
 * It requires TRG to be deployed first for dividend calculations.
 * 
 * Usage:
 * - Local: forge script script/DeployROO.s.sol --rpc-url http://localhost:8545 --broadcast
 * - Pass TRG address: forge script script/DeployROO.s.sol --rpc-url http://localhost:8545 --broadcast --sig "run(address)" 0x...
 */
contract DeployROO is Script {
    uint256 constant INITIAL_SUPPLY = 100e18;  // 100 ROO shares
    
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address trgAddress = vm.envAddress("TRG_ADDRESS");
        
        vm.startBroadcast(deployerPrivateKey);
        
        ROO roo = new ROO(trgAddress, INITIAL_SUPPLY);
        
        console.log("ROO Token deployed at:", address(roo));
        console.log("TRG Reference:", trgAddress);
        console.log("Initial supply:", INITIAL_SUPPLY / 1e18);
        console.log("Owner:", msg.sender);
        
        vm.stopBroadcast();
    }
    
    // Alternative: Deploy with TRG address parameter
    function run(address trgAddress) external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        ROO roo = new ROO(trgAddress, INITIAL_SUPPLY);
        
        console.log("ROO Token deployed at:", address(roo));
        console.log("TRG Reference:", trgAddress);
        console.log("Initial supply:", INITIAL_SUPPLY / 1e18);
        
        vm.stopBroadcast();
    }
}

/**
 * @title DeployROOWithDistribution
 * @dev Deploy ROO with initial token distribution
 */
contract DeployROOWithDistribution is Script {
    uint256 constant INITIAL_SUPPLY = 100e18;
    
    address constant AYA = address(0x1111111111111111111111111111111111111111);
    address constant BEATRIZ = address(0x2222222222222222222222222222222222222222);
    
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address trgAddress = vm.envAddress("TRG_ADDRESS");
        
        vm.startBroadcast(deployerPrivateKey);
        
        ROO roo = new ROO(trgAddress, INITIAL_SUPPLY);
        
        // Distribute shares: Creator keeps 40, Aya gets 35, Beatriz gets 25
        roo.transfer(AYA, 35e18);
        roo.transfer(BEATRIZ, 25e18);
        
        console.log("ROO Token deployed at:", address(roo));
        console.log("Creator:", msg.sender, "Balance: 40");
        console.log("Aya:", AYA, "Balance: 35");
        console.log("Beatriz:", BEATRIZ, "Balance: 25");
        
        vm.stopBroadcast();
    }
}
