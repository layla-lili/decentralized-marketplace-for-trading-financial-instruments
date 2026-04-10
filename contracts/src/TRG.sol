// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TRG Token
 * @dev Triangle Token - Stablecoin for the financial instruments marketplace
 * 
 * Specifications:
 * - ERC20 standard token
 * - Total supply: 4,000 tokens (can mint more)
 * - Decimals: 18 (standard)
 * - Owner can mint new tokens
 * - Any holder can burn their own tokens
 * - Initial distribution: 
 *   - Creator: 3,650 TRG
 *   - Aya: 200 TRG
 *   - Beatriz: 150 TRG
 */

contract TRG {
    // ============ State Variables ============
    
    /// @dev Name of the token
    string public constant name = "Triangle Token";
    
    /// @dev Token symbol
    string public constant symbol = "TRG";
    
    /// @dev Decimals for precision (1 TRG = 10^18 atomic units)
    uint8 public constant decimals = 18;
    
    /// @dev Total supply of tokens
    uint256 private _totalSupply;
    
    /// @dev Owner of the contract (can mint new tokens)
    address public owner;
    
    /// @dev Balance of each account
    mapping(address account => uint256) public balanceOf;
    
    /// @dev Allowance for spending tokens (owner => spender => amount)
    mapping(address owner => mapping(address spender => uint256)) public allowance;

    // ============ Events ============
    
    /// @dev Emitted when tokens are transferred
    event Transfer(address indexed from, address indexed to, uint256 value);
    
    /// @dev Emitted when an allowance is approved
    event Approval(address indexed owner, address indexed spender, uint256 value);
    
    /// @dev Emitted when new tokens are minted
    event Mint(address indexed to, uint256 amount);
    
    /// @dev Emitted when tokens are burned
    event Burn(address indexed from, uint256 amount);

    // ============ Constructor ============
    
    /**
     * @dev Initialize TRG token with initial supply
     * @param initialSupply Initial amount of tokens to mint (in wei/smallest units)
     * 
     * Example: initialSupply = 4000 * 10^18 creates 4000 TRG tokens
     */
    constructor(uint256 initialSupply) {
        owner = msg.sender;
        if (initialSupply > 0) {
            _mint(msg.sender, initialSupply);
        }
    }

    // ============ ERC20 Transfer Functions ============
    
    /**
     * @dev Transfer tokens from sender to recipient
     * @param to Address to transfer to
     * @param amount Amount of tokens to transfer
     * @return true if transfer succeeded
     * 
     * Requirements:
     * - sender must have balance >= amount
     */
    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    /**
     * @dev Transfer tokens on behalf of owner (requires approval)
     * @param from Address to transfer from
     * @param to Address to transfer to
     * @param amount Amount of tokens to transfer
     * @return true if transfer succeeded
     * 
     * Requirements:
     * - from must have balance >= amount
     * - msg.sender must have allowance >= amount
     */
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        allowance[from][msg.sender] -= amount;
        _transfer(from, to, amount);
        return true;
    }

    /**
     * @dev Approve spender to transfer tokens on sender's behalf
     * @param spender Address that is approved to spend
     * @param amount Amount spender is approved to transfer
     * @return true if approval succeeded
     */
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    /**
     * @dev Increase allowance for spender
     * @param spender Address to increase allowance for
     * @param addedValue Amount to increase by
     * @return true if increase succeeded
     */
    function increaseAllowance(address spender, uint256 addedValue) external returns (bool) {
        allowance[msg.sender][spender] += addedValue;
        emit Approval(msg.sender, spender, allowance[msg.sender][spender]);
        return true;
    }

    /**
     * @dev Decrease allowance for spender
     * @param spender Address to decrease allowance for
     * @param subtractedValue Amount to decrease by
     * @return true if decrease succeeded
     */
    function decreaseAllowance(address spender, uint256 subtractedValue) external returns (bool) {
        require(allowance[msg.sender][spender] >= subtractedValue, "Decreased allowance below zero");
        allowance[msg.sender][spender] -= subtractedValue;
        emit Approval(msg.sender, spender, allowance[msg.sender][spender]);
        return true;
    }

    // ============ Mint Function (Owner Only) ============
    
    /**
     * @dev Mint new tokens (only owner can call)
     * @param to Address to mint tokens to
     * @param amount Amount of tokens to mint
     * 
     * Requirements:
     * - Only owner can call
     * - Increases total supply
     * 
     * Use cases:
     * - Issuer creates more stablecoin as needed
     * - Backing additional transactions
     */
    function mint(address to, uint256 amount) external {
        require(msg.sender == owner, "Only owner can mint");
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0, "Mint amount must be positive");
        
        _mint(to, amount);
    }

    /**
     * @dev Internal mint function (updates balances and supply)
     * @param to Address to mint to
     * @param amount Amount to mint
     */
    function _mint(address to, uint256 amount) internal {
        _totalSupply += amount;
        balanceOf[to] += amount;
        emit Mint(to, amount);
        emit Transfer(address(0), to, amount);
    }

    // ============ Burn Function (Anyone) ============
    
    /**
     * @dev Burn tokens from sender's balance
     * @param amount Amount of tokens to burn
     * @return true if burn succeeded
     * 
     * Requirements:
     * - Sender must have balance >= amount
     * 
     * Use cases:
     * - Remove TRG from circulation
     * - Reduce supply if needed
     * - Any token holder can burn their own tokens
     */
    function burn(uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance to burn");
        require(amount > 0, "Burn amount must be positive");
        
        _burn(msg.sender, amount);
        return true;
    }

    /**
     * @dev Burn tokens from another address (requires approval)
     * @param from Address to burn from
     * @param amount Amount to burn
     * @return true if burn succeeded
     * 
     * Requirements:
     * - from must have balance >= amount
     * - msg.sender must have allowance >= amount
     */
    function burnFrom(address from, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance to burn");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        
        allowance[from][msg.sender] -= amount;
        _burn(from, amount);
        return true;
    }

    /**
     * @dev Internal burn function (updates balances and supply)
     * @param from Address to burn from
     * @param amount Amount to burn
     */
    function _burn(address from, uint256 amount) internal {
        _totalSupply -= amount;
        balanceOf[from] -= amount;
        emit Burn(from, amount);
        emit Transfer(from, address(0), amount);
    }

    // ============ Internal Transfer Function ============
    
    /**
     * @dev Internal transfer function with validation
     * @param from Sender address
     * @param to Recipient address
     * @param amount Amount to transfer
     */
    function _transfer(address from, address to, uint256 amount) internal {
        require(from != address(0), "Transfer from zero address");
        require(to != address(0), "Transfer to zero address");
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(amount > 0, "Transfer amount must be positive");
        
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }

    // ============ View Functions ============
    
    /**
     * @dev Get total supply of tokens
     * @return Total number of tokens in circulation
     */
    function totalSupply() external view returns (uint256) {
        return _totalSupply;
    }

    /**
     * @dev Get balance of an account
     * @param account Address to check balance for
     * @return balance Number of tokens owned
     */
    function getBalance(address account) external view returns (uint256) {
        return balanceOf[account];
    }

    /**
     * @dev Get remaining allowance for spender
     * @param tokenOwner Address of token owner
     * @param spender Address of spender
     * @return Amount of tokens spender can transfer
     */
    function getAllowance(address tokenOwner, address spender) external view returns (uint256) {
        return allowance[tokenOwner][spender];
    }
}
