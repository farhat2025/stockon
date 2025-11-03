// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DeFiIntegration
 * @notice Connect to DeFi protocols for yield farming
 * @dev Simplified DeFi integration contract with yield farming capabilities
 * @dev Note: This is a mock implementation for demo purposes
 *      Real implementation would integrate with Aave/Compound interfaces
 */
contract DeFiIntegration {
    struct YieldStrategy {
        string name;
        string protocol; // Aave, Compound, etc.
        uint256 totalDeposited;
        uint256 totalYieldEarned;
        uint256 apy; // Annual Percentage Yield in basis points (e.g., 500 = 5%)
        bool isActive;
        uint256 createdAt;
    }

    struct UserPosition {
        uint256 depositedAmount;
        uint256 depositedAt;
        uint256 lastHarvestAt;
        uint256 totalHarvested;
        uint256 strategyId;
    }

    mapping(uint256 => YieldStrategy) public strategies;
    mapping(address => mapping(uint256 => UserPosition)) public userPositions;
    mapping(uint256 => address[]) public strategyUsers;
    
    uint256 public strategyCount;
    uint256 public constant MINIMUM_DEPOSIT = 0.01 ether;
    uint256 public constant BASIS_POINTS = 10000;
    
    address public owner;
    
    event StrategyCreated(uint256 indexed strategyId, string name, string protocol, uint256 apy);
    event Deposited(address indexed user, uint256 indexed strategyId, uint256 amount);
    event Withdrawn(address indexed user, uint256 indexed strategyId, uint256 amount);
    event YieldHarvested(address indexed user, uint256 indexed strategyId, uint256 amount);
    event APYUpdated(uint256 indexed strategyId, uint256 newAPY);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
        
        // Initialize default strategies
        _createStrategy("Aave ETH Lending", "Aave", 320); // 3.2% APY
        _createStrategy("Compound USDC", "Compound", 450); // 4.5% APY
        _createStrategy("Curve Stablecoin Pool", "Curve", 580); // 5.8% APY
    }

    /**
     * @notice Create a new yield strategy (internal)
     * @param _name Strategy name
     * @param _protocol Protocol name
     * @param _apy APY in basis points
     */
    function _createStrategy(
        string memory _name,
        string memory _protocol,
        uint256 _apy
    ) internal returns (uint256) {
        uint256 strategyId = strategyCount++;

        strategies[strategyId] = YieldStrategy({
            name: _name,
            protocol: _protocol,
            totalDeposited: 0,
            totalYieldEarned: 0,
            apy: _apy,
            isActive: true,
            createdAt: block.timestamp
        });

        emit StrategyCreated(strategyId, _name, _protocol, _apy);
        return strategyId;
    }

    /**
     * @notice Create a new yield strategy (owner only)
     * @param _name Strategy name
     * @param _protocol Protocol name
     * @param _apy APY in basis points
     */
    function createStrategy(
        string memory _name,
        string memory _protocol,
        uint256 _apy
    ) external onlyOwner returns (uint256) {
        return _createStrategy(_name, _protocol, _apy);
    }

    /**
     * @notice Deposit funds into a yield strategy
     * @param _strategyId The strategy to deposit into
     */
    function deposit(uint256 _strategyId) external payable {
        YieldStrategy storage strategy = strategies[_strategyId];
        require(strategy.isActive, "Strategy is not active");
        require(msg.value >= MINIMUM_DEPOSIT, "Deposit below minimum");

        UserPosition storage position = userPositions[msg.sender][_strategyId];

        if (position.depositedAmount == 0) {
            strategyUsers[_strategyId].push(msg.sender);
            position.depositedAt = block.timestamp;
            position.lastHarvestAt = block.timestamp;
            position.strategyId = _strategyId;
        }

        position.depositedAmount += msg.value;
        strategy.totalDeposited += msg.value;

        emit Deposited(msg.sender, _strategyId, msg.value);
    }

    /**
     * @notice Calculate pending yield for a user
     * @param _user User address
     * @param _strategyId Strategy ID
     */
    function calculatePendingYield(address _user, uint256 _strategyId) public view returns (uint256) {
        UserPosition memory position = userPositions[_user][_strategyId];
        YieldStrategy memory strategy = strategies[_strategyId];

        if (position.depositedAmount == 0) return 0;

        uint256 timeElapsed = block.timestamp - position.lastHarvestAt;
        uint256 annualYield = (position.depositedAmount * strategy.apy) / BASIS_POINTS;
        uint256 yield = (annualYield * timeElapsed) / 365 days;

        return yield;
    }

    /**
     * @notice Harvest accumulated yield
     * @param _strategyId The strategy to harvest from
     */
    function harvestYield(uint256 _strategyId) external {
        UserPosition storage position = userPositions[msg.sender][_strategyId];
        require(position.depositedAmount > 0, "No deposits found");

        uint256 yield = calculatePendingYield(msg.sender, _strategyId);
        require(yield > 0, "No yield to harvest");
        require(address(this).balance >= yield, "Insufficient contract balance");

        position.lastHarvestAt = block.timestamp;
        position.totalHarvested += yield;
        strategies[_strategyId].totalYieldEarned += yield;

        (bool success, ) = msg.sender.call{value: yield}("");
        require(success, "Yield transfer failed");

        emit YieldHarvested(msg.sender, _strategyId, yield);
    }

    /**
     * @notice Withdraw deposited funds
     * @param _strategyId The strategy to withdraw from
     * @param _amount Amount to withdraw (0 for full withdrawal)
     */
    function withdraw(uint256 _strategyId, uint256 _amount) external {
        UserPosition storage position = userPositions[msg.sender][_strategyId];
        require(position.depositedAmount > 0, "No deposits found");

        uint256 withdrawAmount = _amount == 0 ? position.depositedAmount : _amount;
        require(position.depositedAmount >= withdrawAmount, "Insufficient balance");

        // Harvest any pending yield first
        uint256 yield = calculatePendingYield(msg.sender, _strategyId);
        if (yield > 0) {
            position.lastHarvestAt = block.timestamp;
            position.totalHarvested += yield;
            strategies[_strategyId].totalYieldEarned += yield;
        }

        position.depositedAmount -= withdrawAmount;
        strategies[_strategyId].totalDeposited -= withdrawAmount;

        uint256 totalTransfer = withdrawAmount + yield;
        require(address(this).balance >= totalTransfer, "Insufficient contract balance");

        (bool success, ) = msg.sender.call{value: totalTransfer}("");
        require(success, "Withdrawal failed");

        emit Withdrawn(msg.sender, _strategyId, withdrawAmount);
        if (yield > 0) {
            emit YieldHarvested(msg.sender, _strategyId, yield);
        }
    }

    /**
     * @notice Update strategy APY (owner only)
     * @param _strategyId Strategy ID
     * @param _newAPY New APY in basis points
     */
    function updateAPY(uint256 _strategyId, uint256 _newAPY) external onlyOwner {
        require(strategies[_strategyId].createdAt > 0, "Strategy does not exist");
        
        strategies[_strategyId].apy = _newAPY;
        
        emit APYUpdated(_strategyId, _newAPY);
    }

    /**
     * @notice Toggle strategy active status (owner only)
     * @param _strategyId Strategy ID
     */
    function toggleStrategyStatus(uint256 _strategyId) external onlyOwner {
        require(strategies[_strategyId].createdAt > 0, "Strategy does not exist");
        
        strategies[_strategyId].isActive = !strategies[_strategyId].isActive;
    }

    /**
     * @notice Get strategy information
     * @param _strategyId Strategy ID
     */
    function getStrategyInfo(uint256 _strategyId) external view returns (
        string memory name,
        string memory protocol,
        uint256 totalDeposited,
        uint256 totalYieldEarned,
        uint256 apy,
        bool isActive,
        uint256 userCount
    ) {
        YieldStrategy memory strategy = strategies[_strategyId];
        return (
            strategy.name,
            strategy.protocol,
            strategy.totalDeposited,
            strategy.totalYieldEarned,
            strategy.apy,
            strategy.isActive,
            strategyUsers[_strategyId].length
        );
    }

    /**
     * @notice Get user position information
     * @param _user User address
     * @param _strategyId Strategy ID
     */
    function getUserPosition(address _user, uint256 _strategyId) external view returns (
        uint256 depositedAmount,
        uint256 depositedAt,
        uint256 totalHarvested,
        uint256 pendingYield,
        uint256 currentAPY
    ) {
        UserPosition memory position = userPositions[_user][_strategyId];
        uint256 pending = calculatePendingYield(_user, _strategyId);
        uint256 apy = strategies[_strategyId].apy;

        return (
            position.depositedAmount,
            position.depositedAt,
            position.totalHarvested,
            pending,
            apy
        );
    }

    /**
     * @notice Get all active strategies
     */
    function getActiveStrategies() external view returns (
        uint256[] memory strategyIds,
        string[] memory names,
        uint256[] memory apys
    ) {
        uint256 activeCount = 0;
        
        for (uint256 i = 0; i < strategyCount; i++) {
            if (strategies[i].isActive) {
                activeCount++;
            }
        }

        strategyIds = new uint256[](activeCount);
        names = new string[](activeCount);
        apys = new uint256[](activeCount);

        uint256 index = 0;
        for (uint256 i = 0; i < strategyCount; i++) {
            if (strategies[i].isActive) {
                strategyIds[index] = i;
                names[index] = strategies[i].name;
                apys[index] = strategies[i].apy;
                index++;
            }
        }

        return (strategyIds, names, apys);
    }

    /**
     * @notice Estimate yield for a deposit amount
     * @param _strategyId Strategy ID
     * @param _amount Deposit amount
     * @param _days Number of days
     */
    function estimateYield(
        uint256 _strategyId,
        uint256 _amount,
        uint256 _days
    ) external view returns (uint256) {
        YieldStrategy memory strategy = strategies[_strategyId];
        require(strategy.isActive, "Strategy is not active");

        uint256 annualYield = (_amount * strategy.apy) / BASIS_POINTS;
        uint256 dailyYield = annualYield / 365;
        uint256 estimatedYield = dailyYield * _days;

        return estimatedYield;
    }

    /**
     * @notice Fund contract for yield distribution (owner only)
     */
    function fundContract() external payable onlyOwner {}

    receive() external payable {}
}
