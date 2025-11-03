// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title InvestmentPool
 * @notice Pool user funds for AI predictions with yield distribution
 * @dev Implements secure fund pooling with automated yield distribution
 */
contract InvestmentPool {
    struct Pool {
        uint256 totalDeposits;
        uint256 totalYield;
        uint256 createdAt;
        bool isActive;
        string strategy;
    }

    struct UserDeposit {
        uint256 amount;
        uint256 depositedAt;
        uint256 lastClaimAt;
        uint256 poolId;
    }

    mapping(uint256 => Pool) public pools;
    mapping(address => mapping(uint256 => UserDeposit)) public userDeposits;
    mapping(uint256 => address[]) public poolInvestors;
    
    uint256 public poolCount;
    uint256 public constant MINIMUM_DEPOSIT = 0.01 ether;
    uint256 public constant YIELD_PERCENTAGE = 5; // 5% annual yield
    
    address public owner;
    
    event PoolCreated(uint256 indexed poolId, string strategy, uint256 timestamp);
    event Deposited(address indexed user, uint256 indexed poolId, uint256 amount);
    event YieldClaimed(address indexed user, uint256 indexed poolId, uint256 amount);
    event Withdrawn(address indexed user, uint256 indexed poolId, uint256 amount);
    event YieldDistributed(uint256 indexed poolId, uint256 totalYield);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Create a new investment pool
     * @param _strategy The AI prediction strategy for this pool
     */
    function createPool(string memory _strategy) external onlyOwner returns (uint256) {
        uint256 poolId = poolCount++;
        
        pools[poolId] = Pool({
            totalDeposits: 0,
            totalYield: 0,
            createdAt: block.timestamp,
            isActive: true,
            strategy: _strategy
        });

        emit PoolCreated(poolId, _strategy, block.timestamp);
        return poolId;
    }

    /**
     * @notice Deposit funds into a pool
     * @param _poolId The pool to deposit into
     */
    function deposit(uint256 _poolId) external payable {
        require(pools[_poolId].isActive, "Pool is not active");
        require(msg.value >= MINIMUM_DEPOSIT, "Deposit below minimum");

        Pool storage pool = pools[_poolId];
        UserDeposit storage userDeposit = userDeposits[msg.sender][_poolId];

        if (userDeposit.amount == 0) {
            poolInvestors[_poolId].push(msg.sender);
            userDeposit.depositedAt = block.timestamp;
            userDeposit.lastClaimAt = block.timestamp;
            userDeposit.poolId = _poolId;
        }

        userDeposit.amount += msg.value;
        pool.totalDeposits += msg.value;

        emit Deposited(msg.sender, _poolId, msg.value);
    }

    /**
     * @notice Calculate yield for a user in a pool
     * @param _user The user address
     * @param _poolId The pool ID
     */
    function calculateYield(address _user, uint256 _poolId) public view returns (uint256) {
        UserDeposit memory userDeposit = userDeposits[_user][_poolId];
        
        if (userDeposit.amount == 0) return 0;

        uint256 timeElapsed = block.timestamp - userDeposit.lastClaimAt;
        uint256 annualYield = (userDeposit.amount * YIELD_PERCENTAGE) / 100;
        uint256 yield = (annualYield * timeElapsed) / 365 days;

        return yield;
    }

    /**
     * @notice Claim accumulated yield
     * @param _poolId The pool to claim from
     */
    function claimYield(uint256 _poolId) external {
        UserDeposit storage userDeposit = userDeposits[msg.sender][_poolId];
        require(userDeposit.amount > 0, "No deposits found");

        uint256 yield = calculateYield(msg.sender, _poolId);
        require(yield > 0, "No yield to claim");
        require(address(this).balance >= yield, "Insufficient contract balance");

        userDeposit.lastClaimAt = block.timestamp;
        
        (bool success, ) = msg.sender.call{value: yield}("");
        require(success, "Yield transfer failed");

        emit YieldClaimed(msg.sender, _poolId, yield);
    }

    /**
     * @notice Withdraw deposits from a pool
     * @param _poolId The pool to withdraw from
     * @param _amount Amount to withdraw
     */
    function withdraw(uint256 _poolId, uint256 _amount) external {
        UserDeposit storage userDeposit = userDeposits[msg.sender][_poolId];
        require(userDeposit.amount >= _amount, "Insufficient balance");

        // Claim any pending yield first
        uint256 yield = calculateYield(msg.sender, _poolId);
        if (yield > 0) {
            userDeposit.lastClaimAt = block.timestamp;
        }

        userDeposit.amount -= _amount;
        pools[_poolId].totalDeposits -= _amount;

        uint256 totalTransfer = _amount + yield;
        require(address(this).balance >= totalTransfer, "Insufficient contract balance");

        (bool success, ) = msg.sender.call{value: totalTransfer}("");
        require(success, "Withdrawal failed");

        emit Withdrawn(msg.sender, _poolId, _amount);
        if (yield > 0) {
            emit YieldClaimed(msg.sender, _poolId, yield);
        }
    }

    /**
     * @notice Distribute yield to the pool (owner only)
     * @param _poolId The pool to distribute yield to
     */
    function distributeYield(uint256 _poolId) external payable onlyOwner {
        require(pools[_poolId].isActive, "Pool is not active");
        
        pools[_poolId].totalYield += msg.value;
        
        emit YieldDistributed(_poolId, msg.value);
    }

    /**
     * @notice Get pool information
     * @param _poolId The pool ID
     */
    function getPoolInfo(uint256 _poolId) external view returns (
        uint256 totalDeposits,
        uint256 totalYield,
        uint256 createdAt,
        bool isActive,
        string memory strategy,
        uint256 investorCount
    ) {
        Pool memory pool = pools[_poolId];
        return (
            pool.totalDeposits,
            pool.totalYield,
            pool.createdAt,
            pool.isActive,
            pool.strategy,
            poolInvestors[_poolId].length
        );
    }

    /**
     * @notice Get user deposit information
     * @param _user The user address
     * @param _poolId The pool ID
     */
    function getUserDeposit(address _user, uint256 _poolId) external view returns (
        uint256 amount,
        uint256 depositedAt,
        uint256 lastClaimAt,
        uint256 pendingYield
    ) {
        UserDeposit memory userDeposit = userDeposits[_user][_poolId];
        uint256 yield = calculateYield(_user, _poolId);
        
        return (
            userDeposit.amount,
            userDeposit.depositedAt,
            userDeposit.lastClaimAt,
            yield
        );
    }

    /**
     * @notice Toggle pool active status
     * @param _poolId The pool ID
     */
    function togglePoolStatus(uint256 _poolId) external onlyOwner {
        pools[_poolId].isActive = !pools[_poolId].isActive;
    }

    receive() external payable {}
}
