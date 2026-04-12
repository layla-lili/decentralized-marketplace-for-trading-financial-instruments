// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount ) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract Vault {
     // ============ State Variables ============

     /// @dev Owner of the vault (the backend/platform)
    address public owner; 

    /// @dev Track holdings: user => token => amount
    mapping(address user => mapping(address token => uint256)) public holdings;

     // ============ Events ============
    
    event DepositReceived(address indexed user, address indexed token, uint256 amount);
    event WithdrawalAuthorized(address indexed user, address indexed token, uint256 amount);

      // ============ Modifiers ============
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call");
        _;
    }

     // ============ Constructor ============
    
    constructor() {
        owner = msg.sender;
    }

    /// @dev Records when a user deposits tokens
/// Called AFTER user transfers tokens to this contract
/// Example: User does TRG.transfer(vaultAddress, 100)
///         Then backend calls recordDeposit(userAddress, trgAddress, 100)
function recordDeposit(
    address user,
    address token,
    uint256 amount
) external onlyOwner {
    require(user != address(0), "Invalid user");
    require(token != address(0), "Invalid token");
    require(amount > 0, "Amount must be positive");
    
    // Add to user's holdings
    holdings[user][token] += amount;
    
    emit DepositReceived(user, token, amount);
}

/// @dev Authorizes and executes a withdrawal
/// Only backend (owner) can call this
/// Sends tokens from Vault to user's wallet
function operateWithdrawal(
    address user,
    address token,
    uint256 amount
) external onlyOwner {
    require(user != address(0), "Invalid user");
    require(token != address(0), "Invalid token");
    require(amount > 0, "Amount must be positive");
    
    // Check user has enough holdings
    require(holdings[user][token] >= amount, "Insufficient holdings");
    
    // Reduce holdings
    holdings[user][token] -= amount;
    
    // Transfer tokens to user
    bool success = IERC20(token).transfer(user, amount);
    require(success, "Transfer failed");
    
    emit WithdrawalAuthorized(user, token, amount);
}

/// @dev Get how much of a token a user has in vault
function getHolding(address user, address token) external view returns (uint256) {
    return holdings[user][token];
}

}
