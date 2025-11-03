// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PredictionMarket
 * @notice Bet on AI prediction accuracy with automated settlements
 * @dev Decentralized prediction market for AI model performance
 */
contract PredictionMarket {
    enum PredictionStatus { Active, Resolved, Cancelled }
    enum Outcome { Pending, Success, Failure }

    struct Prediction {
        string description;
        uint256 targetValue;
        uint256 deadline;
        uint256 totalStakedSuccess;
        uint256 totalStakedFailure;
        PredictionStatus status;
        Outcome outcome;
        uint256 createdAt;
        address creator;
    }

    struct UserStake {
        uint256 amountSuccess;
        uint256 amountFailure;
        bool hasClaimed;
    }

    mapping(uint256 => Prediction) public predictions;
    mapping(uint256 => mapping(address => UserStake)) public userStakes;
    mapping(uint256 => address[]) public predictionStakers;
    
    uint256 public predictionCount;
    uint256 public constant MINIMUM_STAKE = 0.001 ether;
    uint256 public constant PLATFORM_FEE = 2; // 2% fee
    
    address public owner;
    uint256 public totalFeesCollected;
    
    event PredictionCreated(uint256 indexed predictionId, string description, uint256 deadline);
    event StakePlaced(address indexed user, uint256 indexed predictionId, bool isSuccess, uint256 amount);
    event PredictionResolved(uint256 indexed predictionId, Outcome outcome, uint256 timestamp);
    event RewardClaimed(address indexed user, uint256 indexed predictionId, uint256 amount);
    event PredictionCancelled(uint256 indexed predictionId);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Create a new prediction market
     * @param _description The prediction description
     * @param _targetValue The target value to predict
     * @param _deadline When the prediction can be resolved
     */
    function createPrediction(
        string memory _description,
        uint256 _targetValue,
        uint256 _deadline
    ) external returns (uint256) {
        require(_deadline > block.timestamp, "Deadline must be in future");

        uint256 predictionId = predictionCount++;

        predictions[predictionId] = Prediction({
            description: _description,
            targetValue: _targetValue,
            deadline: _deadline,
            totalStakedSuccess: 0,
            totalStakedFailure: 0,
            status: PredictionStatus.Active,
            outcome: Outcome.Pending,
            createdAt: block.timestamp,
            creator: msg.sender
        });

        emit PredictionCreated(predictionId, _description, _deadline);
        return predictionId;
    }

    /**
     * @notice Stake on a prediction outcome
     * @param _predictionId The prediction to stake on
     * @param _stakeOnSuccess True for success, false for failure
     */
    function stake(uint256 _predictionId, bool _stakeOnSuccess) external payable {
        Prediction storage prediction = predictions[_predictionId];
        require(prediction.status == PredictionStatus.Active, "Prediction not active");
        require(block.timestamp < prediction.deadline, "Prediction deadline passed");
        require(msg.value >= MINIMUM_STAKE, "Stake below minimum");

        UserStake storage userStake = userStakes[_predictionId][msg.sender];

        if (userStake.amountSuccess == 0 && userStake.amountFailure == 0) {
            predictionStakers[_predictionId].push(msg.sender);
        }

        if (_stakeOnSuccess) {
            userStake.amountSuccess += msg.value;
            prediction.totalStakedSuccess += msg.value;
        } else {
            userStake.amountFailure += msg.value;
            prediction.totalStakedFailure += msg.value;
        }

        emit StakePlaced(msg.sender, _predictionId, _stakeOnSuccess, msg.value);
    }

    /**
     * @notice Resolve a prediction (owner only)
     * @param _predictionId The prediction to resolve
     * @param _outcome The actual outcome
     */
    function resolvePrediction(uint256 _predictionId, Outcome _outcome) external onlyOwner {
        Prediction storage prediction = predictions[_predictionId];
        require(prediction.status == PredictionStatus.Active, "Prediction not active");
        require(block.timestamp >= prediction.deadline, "Deadline not reached");
        require(_outcome != Outcome.Pending, "Invalid outcome");

        prediction.status = PredictionStatus.Resolved;
        prediction.outcome = _outcome;

        emit PredictionResolved(_predictionId, _outcome, block.timestamp);
    }

    /**
     * @notice Calculate reward for a user
     * @param _predictionId The prediction ID
     * @param _user The user address
     */
    function calculateReward(uint256 _predictionId, address _user) public view returns (uint256) {
        Prediction memory prediction = predictions[_predictionId];
        UserStake memory userStake = userStakes[_predictionId][_user];

        if (prediction.status != PredictionStatus.Resolved) return 0;
        if (userStake.hasClaimed) return 0;

        uint256 winningStake = 0;
        uint256 totalWinningPool = 0;
        uint256 totalLosingPool = 0;

        if (prediction.outcome == Outcome.Success) {
            winningStake = userStake.amountSuccess;
            totalWinningPool = prediction.totalStakedSuccess;
            totalLosingPool = prediction.totalStakedFailure;
        } else if (prediction.outcome == Outcome.Failure) {
            winningStake = userStake.amountFailure;
            totalWinningPool = prediction.totalStakedFailure;
            totalLosingPool = prediction.totalStakedSuccess;
        }

        if (winningStake == 0 || totalWinningPool == 0) return 0;

        // Calculate proportional share of losing pool
        uint256 share = (winningStake * totalLosingPool) / totalWinningPool;
        
        // Deduct platform fee
        uint256 fee = (share * PLATFORM_FEE) / 100;
        uint256 netWinnings = share - fee;

        // Return original stake plus winnings
        return winningStake + netWinnings;
    }

    /**
     * @notice Claim rewards from a resolved prediction
     * @param _predictionId The prediction to claim from
     */
    function claimReward(uint256 _predictionId) external {
        Prediction storage prediction = predictions[_predictionId];
        require(prediction.status == PredictionStatus.Resolved, "Prediction not resolved");

        UserStake storage userStake = userStakes[_predictionId][msg.sender];
        require(!userStake.hasClaimed, "Reward already claimed");

        uint256 reward = calculateReward(_predictionId, msg.sender);
        require(reward > 0, "No reward to claim");

        userStake.hasClaimed = true;

        // Calculate and collect platform fee
        uint256 winningStake = prediction.outcome == Outcome.Success 
            ? userStake.amountSuccess 
            : userStake.amountFailure;
        uint256 fee = ((reward - winningStake) * PLATFORM_FEE) / (100 - PLATFORM_FEE);
        totalFeesCollected += fee;

        (bool success, ) = msg.sender.call{value: reward}("");
        require(success, "Reward transfer failed");

        emit RewardClaimed(msg.sender, _predictionId, reward);
    }

    /**
     * @notice Cancel a prediction and refund stakes (owner only)
     * @param _predictionId The prediction to cancel
     */
    function cancelPrediction(uint256 _predictionId) external onlyOwner {
        Prediction storage prediction = predictions[_predictionId];
        require(prediction.status == PredictionStatus.Active, "Prediction not active");

        prediction.status = PredictionStatus.Cancelled;

        emit PredictionCancelled(_predictionId);
    }

    /**
     * @notice Claim refund for a cancelled prediction
     * @param _predictionId The cancelled prediction
     */
    function claimRefund(uint256 _predictionId) external {
        Prediction storage prediction = predictions[_predictionId];
        require(prediction.status == PredictionStatus.Cancelled, "Prediction not cancelled");

        UserStake storage userStake = userStakes[_predictionId][msg.sender];
        require(!userStake.hasClaimed, "Refund already claimed");

        uint256 refundAmount = userStake.amountSuccess + userStake.amountFailure;
        require(refundAmount > 0, "No stake to refund");

        userStake.hasClaimed = true;

        (bool success, ) = msg.sender.call{value: refundAmount}("");
        require(success, "Refund transfer failed");
    }

    /**
     * @notice Get prediction details
     * @param _predictionId The prediction ID
     */
    function getPredictionDetails(uint256 _predictionId) external view returns (
        string memory description,
        uint256 targetValue,
        uint256 deadline,
        uint256 totalStakedSuccess,
        uint256 totalStakedFailure,
        PredictionStatus status,
        Outcome outcome,
        uint256 stakerCount
    ) {
        Prediction memory prediction = predictions[_predictionId];
        return (
            prediction.description,
            prediction.targetValue,
            prediction.deadline,
            prediction.totalStakedSuccess,
            prediction.totalStakedFailure,
            prediction.status,
            prediction.outcome,
            predictionStakers[_predictionId].length
        );
    }

    /**
     * @notice Get user stake information
     * @param _predictionId The prediction ID
     * @param _user The user address
     */
    function getUserStake(uint256 _predictionId, address _user) external view returns (
        uint256 amountSuccess,
        uint256 amountFailure,
        bool hasClaimed,
        uint256 potentialReward
    ) {
        UserStake memory userStake = userStakes[_predictionId][_user];
        uint256 reward = calculateReward(_predictionId, _user);

        return (
            userStake.amountSuccess,
            userStake.amountFailure,
            userStake.hasClaimed,
            reward
        );
    }

    /**
     * @notice Get current odds for a prediction
     * @param _predictionId The prediction ID
     */
    function getOdds(uint256 _predictionId) external view returns (
        uint256 successOdds,
        uint256 failureOdds
    ) {
        Prediction memory prediction = predictions[_predictionId];
        
        uint256 totalStaked = prediction.totalStakedSuccess + prediction.totalStakedFailure;
        if (totalStaked == 0) return (50, 50);

        successOdds = (prediction.totalStakedSuccess * 100) / totalStaked;
        failureOdds = 100 - successOdds;

        return (successOdds, failureOdds);
    }

    /**
     * @notice Withdraw collected fees (owner only)
     */
    function withdrawFees() external onlyOwner {
        uint256 amount = totalFeesCollected;
        require(amount > 0, "No fees to withdraw");

        totalFeesCollected = 0;

        (bool success, ) = owner.call{value: amount}("");
        require(success, "Fee withdrawal failed");
    }

    receive() external payable {}
}
