// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PortfolioTracker
 * @notice On-chain portfolio tracking with real-time balance updates
 * @dev Tracks user portfolios across multiple assets with performance metrics
 */
contract PortfolioTracker {
    struct Asset {
        string symbol;
        uint256 amount;
        uint256 averagePrice;
        uint256 lastUpdated;
        bool isActive;
    }

    struct Portfolio {
        uint256 totalValue;
        uint256 initialInvestment;
        uint256 createdAt;
        uint256 lastRebalanced;
        string riskProfile; // Conservative, Moderate, Aggressive
    }

    struct PerformanceMetrics {
        int256 totalReturn;
        int256 percentageReturn;
        uint256 highestValue;
        uint256 lowestValue;
        uint256 lastCalculated;
    }

    mapping(address => Portfolio) public portfolios;
    mapping(address => mapping(string => Asset)) public userAssets;
    mapping(address => string[]) public assetSymbols;
    mapping(address => PerformanceMetrics) public performanceMetrics;
    
    mapping(string => uint256) public assetPrices; // Mock price oracle
    
    address public owner;
    
    event PortfolioCreated(address indexed user, uint256 initialInvestment, string riskProfile);
    event AssetAdded(address indexed user, string symbol, uint256 amount, uint256 price);
    event AssetUpdated(address indexed user, string symbol, uint256 newAmount, uint256 newPrice);
    event AssetRemoved(address indexed user, string symbol);
    event PortfolioRebalanced(address indexed user, uint256 timestamp);
    event PerformanceUpdated(address indexed user, int256 totalReturn, int256 percentageReturn);
    event PriceUpdated(string symbol, uint256 newPrice);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
        
        // Initialize mock prices
        assetPrices["BTC"] = 45000 * 1e18;
        assetPrices["ETH"] = 2500 * 1e18;
        assetPrices["AAPL"] = 175 * 1e18;
        assetPrices["TSLA"] = 240 * 1e18;
        assetPrices["GOOGL"] = 140 * 1e18;
    }

    /**
     * @notice Create a new portfolio
     * @param _riskProfile The risk profile (Conservative, Moderate, Aggressive)
     */
    function createPortfolio(string memory _riskProfile) external payable {
        require(portfolios[msg.sender].createdAt == 0, "Portfolio already exists");
        require(msg.value > 0, "Initial investment required");

        portfolios[msg.sender] = Portfolio({
            totalValue: msg.value,
            initialInvestment: msg.value,
            createdAt: block.timestamp,
            lastRebalanced: block.timestamp,
            riskProfile: _riskProfile
        });

        performanceMetrics[msg.sender] = PerformanceMetrics({
            totalReturn: 0,
            percentageReturn: 0,
            highestValue: msg.value,
            lowestValue: msg.value,
            lastCalculated: block.timestamp
        });

        emit PortfolioCreated(msg.sender, msg.value, _riskProfile);
    }

    /**
     * @notice Add an asset to portfolio
     * @param _symbol Asset symbol (e.g., BTC, ETH)
     * @param _amount Amount of asset
     * @param _price Purchase price per unit
     */
    function addAsset(string memory _symbol, uint256 _amount, uint256 _price) external {
        require(portfolios[msg.sender].createdAt > 0, "Portfolio does not exist");
        require(_amount > 0, "Amount must be greater than 0");

        Asset storage asset = userAssets[msg.sender][_symbol];
        
        if (!asset.isActive) {
            assetSymbols[msg.sender].push(_symbol);
            asset.symbol = _symbol;
            asset.isActive = true;
            asset.amount = _amount;
            asset.averagePrice = _price;
        } else {
            // Update average price
            uint256 totalCost = (asset.amount * asset.averagePrice) + (_amount * _price);
            uint256 totalAmount = asset.amount + _amount;
            asset.averagePrice = totalCost / totalAmount;
            asset.amount = totalAmount;
        }

        asset.lastUpdated = block.timestamp;

        emit AssetAdded(msg.sender, _symbol, _amount, _price);
        updatePortfolioValue(msg.sender);
    }

    /**
     * @notice Update asset amount
     * @param _symbol Asset symbol
     * @param _newAmount New amount
     */
    function updateAsset(string memory _symbol, uint256 _newAmount) external {
        Asset storage asset = userAssets[msg.sender][_symbol];
        require(asset.isActive, "Asset not found");

        asset.amount = _newAmount;
        asset.lastUpdated = block.timestamp;

        emit AssetUpdated(msg.sender, _symbol, _newAmount, asset.averagePrice);
        updatePortfolioValue(msg.sender);
    }

    /**
     * @notice Remove an asset from portfolio
     * @param _symbol Asset symbol to remove
     */
    function removeAsset(string memory _symbol) external {
        Asset storage asset = userAssets[msg.sender][_symbol];
        require(asset.isActive, "Asset not found");

        asset.isActive = false;
        asset.amount = 0;

        emit AssetRemoved(msg.sender, _symbol);
        updatePortfolioValue(msg.sender);
    }

    /**
     * @notice Update portfolio value and performance metrics
     * @param _user User address
     */
    function updatePortfolioValue(address _user) public {
        Portfolio storage portfolio = portfolios[_user];
        require(portfolio.createdAt > 0, "Portfolio does not exist");

        uint256 totalValue = 0;
        string[] memory symbols = assetSymbols[_user];

        for (uint256 i = 0; i < symbols.length; i++) {
            Asset memory asset = userAssets[_user][symbols[i]];
            if (asset.isActive) {
                uint256 currentPrice = assetPrices[symbols[i]];
                if (currentPrice == 0) currentPrice = asset.averagePrice;
                totalValue += (asset.amount * currentPrice) / 1e18;
            }
        }

        portfolio.totalValue = totalValue;

        // Update performance metrics
        PerformanceMetrics storage metrics = performanceMetrics[_user];
        metrics.totalReturn = int256(totalValue) - int256(portfolio.initialInvestment);
        
        if (portfolio.initialInvestment > 0) {
            metrics.percentageReturn = (metrics.totalReturn * 100) / int256(portfolio.initialInvestment);
        }

        if (totalValue > metrics.highestValue) {
            metrics.highestValue = totalValue;
        }
        if (totalValue < metrics.lowestValue || metrics.lowestValue == 0) {
            metrics.lowestValue = totalValue;
        }

        metrics.lastCalculated = block.timestamp;

        emit PerformanceUpdated(_user, metrics.totalReturn, metrics.percentageReturn);
    }

    /**
     * @notice Update asset price (owner only, simulates oracle)
     * @param _symbol Asset symbol
     * @param _newPrice New price
     */
    function updatePrice(string memory _symbol, uint256 _newPrice) external onlyOwner {
        assetPrices[_symbol] = _newPrice;
        emit PriceUpdated(_symbol, _newPrice);
    }

    /**
     * @notice Rebalance portfolio
     */
    function rebalancePortfolio() external {
        Portfolio storage portfolio = portfolios[msg.sender];
        require(portfolio.createdAt > 0, "Portfolio does not exist");

        portfolio.lastRebalanced = block.timestamp;
        updatePortfolioValue(msg.sender);

        emit PortfolioRebalanced(msg.sender, block.timestamp);
    }

    /**
     * @notice Get portfolio summary
     * @param _user User address
     */
    function getPortfolioSummary(address _user) external view returns (
        uint256 totalValue,
        uint256 initialInvestment,
        int256 totalReturn,
        int256 percentageReturn,
        uint256 assetCount,
        string memory riskProfile
    ) {
        Portfolio memory portfolio = portfolios[_user];
        PerformanceMetrics memory metrics = performanceMetrics[_user];
        
        uint256 activeAssets = 0;
        string[] memory symbols = assetSymbols[_user];
        
        for (uint256 i = 0; i < symbols.length; i++) {
            if (userAssets[_user][symbols[i]].isActive) {
                activeAssets++;
            }
        }

        return (
            portfolio.totalValue,
            portfolio.initialInvestment,
            metrics.totalReturn,
            metrics.percentageReturn,
            activeAssets,
            portfolio.riskProfile
        );
    }

    /**
     * @notice Get all assets in a portfolio
     * @param _user User address
     */
    function getPortfolioAssets(address _user) external view returns (
        string[] memory symbols,
        uint256[] memory amounts,
        uint256[] memory averagePrices,
        uint256[] memory currentPrices
    ) {
        string[] memory allSymbols = assetSymbols[_user];
        uint256 activeCount = 0;

        // Count active assets
        for (uint256 i = 0; i < allSymbols.length; i++) {
            if (userAssets[_user][allSymbols[i]].isActive) {
                activeCount++;
            }
        }

        symbols = new string[](activeCount);
        amounts = new uint256[](activeCount);
        averagePrices = new uint256[](activeCount);
        currentPrices = new uint256[](activeCount);

        uint256 index = 0;
        for (uint256 i = 0; i < allSymbols.length; i++) {
            Asset memory asset = userAssets[_user][allSymbols[i]];
            if (asset.isActive) {
                symbols[index] = allSymbols[i];
                amounts[index] = asset.amount;
                averagePrices[index] = asset.averagePrice;
                currentPrices[index] = assetPrices[allSymbols[i]];
                index++;
            }
        }

        return (symbols, amounts, averagePrices, currentPrices);
    }
}
