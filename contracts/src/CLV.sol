// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./TRG.sol";

/**
 * @title CLV Token
 * @dev Clove Company Token - Share with Dividend functionality
 * 
 * WHAT'S NEW compared to TRG:
 * ✅ Dividend pool system (TRG waiting to distribute)
 * ✅ Share calculation (your share = your CLV / total CLV)
 * ✅ Dividend withdrawal (claim your TRG reward)
 * 
 * Specifications:
 * - Total supply: 100 CLV
 * - Company can deposit TRG as dividend pool
 * - Shareholders withdraw their proportional share
 * - Each share = 1/100 of the company
 */

contract CLV {
    // ============ ERC20 State (COPY FROM TRG) ============
    
    string public constant name = "Clove Company Token";
    string public constant symbol = "CLV";
    uint8 public constant decimals = 18;
    uint256 private _totalSupply;
    address public owner;
    
    mapping(address account => uint256) public balanceOf;
    mapping(address owner => mapping(address spender => uint256)) public allowance;

    // ============ NEW: Dividend State ============
    
    /// @dev Amount of TRG available to distribute to CLV holders
    /// Example: If dividendPool = 5000e18, that's 5000 TRG waiting to be distributed
    uint256 public dividendPool;
    
    /// @dev Tracks who has already withdrawn their dividend
    /// Once you withdraw, you can't withdraw again (prevents double-claiming)
    /// hasWithdrawn[user] = true means user already got their TRG
    mapping(address user => bool) public hasWithdrawn;
    
    /// @dev Reference to the TRG contract (to transfer TRG to/from)
    /// We need this to handle TRG transfers
    TRG public trgToken;

    // ============ Events (COPY FROM TRG + NEW) ============
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Mint(address indexed to, uint256 amount);
    event Burn(address indexed from, uint256 amount);
    
    // NEW: Dividend events
    event DividendPoolDeposited(uint256 amount);
    event DividendWithdrawn(address indexed user, uint256 amount);

    // ============ Constructor ============
    
    /**
     * @dev Initialize CLV token
     * @param _trgAddress Address of deployed TRG contract
     * @param initialSupply Initial CLV supply (100e18 = 100 CLV)
     */
    constructor(address _trgAddress, uint256 initialSupply) {
        owner = msg.sender;
        trgToken = TRG(_trgAddress);  // Store reference to TRG contract
        
        if (initialSupply > 0) {
            _mint(msg.sender, initialSupply);
        }
    }

    // ============ Transfer Functions (COPY FROM TRG) ============
    
    /**
     * @dev Transfer tokens from sender to recipient
     * 
     * (It should be identical - no changes needed)
     */
    function transfer(address to, uint256 amount) external returns (bool) {
      
        // HINT: Use _transfer() helper function
        _transfer(msg.sender, to, amount);
        return true;
    }

    /**
     * @dev Transfer tokens on behalf of owner (requires approval)
     * 
     * (It should be identical - no changes needed)
     */
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
       
        // HINT: Check allowance >= amount, then decrease it, then transfer
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        allowance[from][msg.sender] -= amount;
        _transfer(from, to, amount);
        return true;
    }

    /**
     * @dev Approve spender to transfer tokens on sender's behalf
     * 
     * (It should be identical - no changes needed)
     */
    function approve(address spender, uint256 amount) external returns (bool) {
        // HINT: Set allowance and emit Approval event
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    // ============ Burn Function (COPY FROM TRG) ============
    
    /**
     * @dev Burn tokens from sender's balance
     * 
     * (It should be identical - no changes needed)
     */
    function burn(uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance to burn");
        require(amount > 0, "Burn amount must be positive");
        _burn(msg.sender, amount);
        return true;
    }

    // ============ NEW: Dividend Functions ============
    
    /**
     * @dev Deposit TRG into dividend pool (Company distributes profits)
     * @param amount Amount of TRG to deposit
     * 
     * SCENARIO:
     * - Company makes 5000 TRG profit
     * - Calls: depositDividendPool(5000e18)
     * - Now 5000 TRG sits in dividendPool waiting for shareholders to claim
     * 
     * REQUIREMENTS:
     * - Only owner can call (company sets dividend)
     * - Must transfer TRG FROM owner TO this contract
     * 
     * TODO: Implement this function
     * STEPS:
     * 1. require(msg.sender == owner, "Only owner")
     * 2. require(amount > 0, "Amount must be positive")
     * 3. Transfer TRG from msg.sender to address(this):
     *    trgToken.transferFrom(msg.sender, address(this), amount);
     * 4. Increase dividendPool by amount
     * 5. Emit DividendPoolDeposited event
     */
    function depositDividendPool(uint256 amount) external {
        // TODO: Implement
        // Line 1: Check owner
        require(msg.sender == owner, "Only owner can deposit dividents");
        // Line 2: Check positive amount
        require(amount > 0, "Amount must be positive");
        // Line 3: Transfer TRG using trgToken.transferFrom()
        trgToken.transferFrom(msg.sender, address(this), amount);
        // Line 4: Increase dividendPool
       dividendPool+=amount;
        // Line 5: Emit event
        emit DividendPoolDeposited(amount);
    }

    /**
     * @dev Calculate how much TRG a shareholder is owed
     * @param user Address to calculate dividend for
     * @return Amount of TRG owed to user
     * 
     * MATH EXPLANATION (VERY IMPORTANT):
     * 
     * If you own 10 CLV out of 100 total:
     *   You own 10% of the company
     *   
     * If dividendPool = 5000 TRG:
     *   Your share = (10 / 100) * 5000 = 500 TRG
     * 
     * If you already withdrew:
     *   Your owed amount = 0 (can't claim twice)
     * 
     * FORMULA:
     *   owed = (userCLV / totalCLV) * dividendPool
     *   owed = (userCLV * dividendPool) / totalCLV
     * 
     * TODO: Implement this function
     * STEPS:
     * 1. If dividendPool == 0, return 0 (nothing to distribute)
     * 2. If hasWithdrawn[user] == true, return 0 (already claimed)
     * 3. Get userCLV = balanceOf[user]
     * 4. Get totalCLV = _totalSupply
     * 5. If totalCLV == 0, return 0 (no shares exist)
     * 6. Calculate: (userCLV * dividendPool) / totalCLV
     * 7. Return the calculated amount
     */
    function getDividendOwed(address user) public view returns (uint256) {
        // TODO: Implement
        // Line 1: If dividendPool == 0, return 
        if (dividendPool == 0) return 0;
        // Line 2: If hasWithdrawn[user] == true, return 0
        if (hasWithdrawn[user]) return 0;
        // Line 3: Get userCLV = balanceOf[user]
        uint256 userCLV = balanceOf[user];
        // Line 4: Get totalCLV = _totalSupply
        uint256 totalCLV = _totalSupply;
        // Line 5: If totalCLV == 0, return 0
        if (totalCLV == 0) return 0;
        // Line 6: Calculate (userCLV * dividendPool) / totalCLV
        uint256 owed = (userCLV * dividendPool) / totalCLV;
        // Line 7: return calculated amount
        return owed;
    }

    /**
     * @dev Withdraw your dividend share of TRG
     * 
     * SCENARIO:
     * - Dividend pool has 5000 TRG
     * - You own 10 CLV out of 100 total
     * - You call: withdrawDividend()
     * - You receive: (10/100) * 5000 = 500 TRG
     * - Your balance increases by 500 TRG
     * - hasWithdrawn[you] = true (can't claim again)
     * 
     * TODO: Implement this function
     * STEPS:
     * 1. Calculate owed using getDividendOwed(msg.sender)
     * 2. require(owed > 0, "No dividend owed")
     * 3. require(!hasWithdrawn[msg.sender], "Already withdrawn")
     * 4. Set hasWithdrawn[msg.sender] = true (mark as claimed)
     * 5. Transfer TRG from this contract to msg.sender
     *    trgToken.transfer(msg.sender, owed);
     * 6. Emit DividendWithdrawn event with msg.sender and owed amount
     */
    function withdrawDividend() external {
        // TODO: Implement
        // Line 1: Get owed using getDividendOwed(msg.sender)
        uint256 owned = getDividendOwed(msg.sender);
        // Line 2: require(owed > 0, "No dividend owed")
        require(owned > 0, "No dividened owned");
        // Line 3: require(!hasWithdrawn[msg.sender], "Already withdrawn")
        require(!hasWithdrawn[msg.sender], "Already withdrawn");
        // Line 4: Set hasWithdrawn[msg.sender] = true
        hasWithdrawn[msg.sender] = true;
        // Line 5: Transfer TRG using trgToken.transfer()
        trgToken.transfer(msg.sender, owned);
        // Line 6: Emit DividendWithdrawn event
        emit DividendWithdrawn(msg.sender, owned);
    }

    // ============ Mint & Burn Internal (COPY FROM TRG) ============
    
    /**
     * @dev Mint new tokens (copied from TRG)
     */
    function mint(address to, uint256 amount) external {
        require(msg.sender == owner, "Only owner can mint");
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0, "Mint amount must be positive");
        _mint(to, amount);
    }

    /**
     * @dev Internal mint helper (COPY FROM TRG - identical)
     * 
     * TODO: Implement
     * STEPS:
     * 1. _totalSupply += amount
     * 2. balanceOf[to] += amount
     * 3. Emit Mint event
     * 4. Emit Transfer event (from address(0) to 'to')
     */
    function _mint(address to, uint256 amount) internal {
        // TODO: Implement
        // Line 1: Increase _totalSupply
        _totalSupply += amount;
        // Line 2: Increase balanceOf[to]
        balanceOf[to] += amount;
        // Line 3: Emit Mint event
        emit Mint(to, amount);
        // Line 4: Emit Transfer event with address(0) as 'from'
        emit Transfer(address(0), to, amount);
    }

    /**
     * @dev Internal burn helper (COPY FROM TRG - identical)
     * 
     * TODO: Implement
     * STEPS:
     * 1. _totalSupply -= amount
     * 2. balanceOf[from] -= amount
     * 3. Emit Burn event
     * 4. Emit Transfer event (to address(0))
     */
    function _burn(address from, uint256 amount) internal {
        // TODO: Implement
        // Line 1: Decrease _totalSupply
        _totalSupply -= amount;
        // Line 2: Decrease balanceOf[from]
        balanceOf[from] -= amount;
        // Line 3: Emit Burn event
        emit Burn(from, amount);
        // Line 4: Emit Transfer event with address(0) as 'to'
        emit Transfer(from, address(0), amount);
    }

    /**
     * @dev Internal transfer helper (COPY FROM TRG - identical)
     * 
     * TODO: Implement
     * STEPS:
     * 1. require(from != address(0), "Transfer from zero address")
     * 2. require(to != address(0), "Transfer to zero address")
     * 3. require(balanceOf[from] >= amount, "Insufficient balance")
     * 4. require(amount > 0, "Transfer amount must be positive")
     * 5. balanceOf[from] -= amount
     * 6. balanceOf[to] += amount
     * 7. Emit Transfer event
     */
    function _transfer(address from, address to, uint256 amount) internal {
        // TODO: Implement
        // Line 1-4: Validations
         require(from != address(0), "Transfer from zero address");
         require(to != address(0), "Transfer to zero address");
         require(balanceOf[from] >= amount, "Insufficient balance");
         require(amount > 0, "Transfer amount must be positive");
        // Line 5: Subtract from sender
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    
        
        // Line 6: Add to recipient
        // Line 7: Emit Transfer event
    }

    // ============ View Functions ============
    
    function totalSupply() external view returns (uint256) {
        return _totalSupply;
    }

    function getBalance(address account) external view returns (uint256) {
        return balanceOf[account];
    }

    function getAllowance(address tokenOwner, address spender) external view returns (uint256) {
        return allowance[tokenOwner][spender];
    }
}
