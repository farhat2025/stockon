#!/usr/bin/env python3
"""
STOCKON Smart Contracts Deployment Script
Deploys all 4 smart contracts to Sepolia testnet
"""

import os
import json
from web3 import Web3
from eth_account import Account
from solcx import install_solc, compile_standard
import logging

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Load environment variables
INFURA_PROJECT_ID = os.getenv('INFURA_PROJECT_ID')
ETHERSCAN_API_KEY = os.getenv('ETHERSCAN_API_KEY')
DEPLOYMENT_PRIVATE_KEY = os.getenv('DEPLOYMENT_PRIVATE_KEY')

if not all([INFURA_PROJECT_ID, ETHERSCAN_API_KEY, DEPLOYMENT_PRIVATE_KEY]):
    logger.error("Missing environment variables!")
    exit(1)

# Initialize Web3
sepolia_rpc = f"https://sepolia.infura.io/v3/{INFURA_PROJECT_ID}"
web3 = Web3(Web3.HTTPProvider(sepolia_rpc))

if not web3.is_connected():
    logger.error("Failed to connect to Sepolia testnet!")
    exit(1)

logger.info(f"Connected to Sepolia testnet. Chain ID: {web3.eth.chain_id}")

# Setup account
account = Account.from_key(DEPLOYMENT_PRIVATE_KEY)
logger.info(f"Deployment account: {account.address}")

# Get account balance
balance = web3.eth.get_balance(account.address)
logger.info(f"Account balance: {web3.from_wei(balance, 'ether')} ETH")

if balance < web3.to_wei(0.1, 'ether'):
    logger.error("Insufficient ETH for deployment! Need at least 0.1 ETH")
    exit(1)

# Install Solidity compiler
logger.info("Installing Solidity compiler...")
install_solc('0.8.20')

def compile_contract(contract_path, contract_name):
    """Compile a Solidity contract"""
    logger.info(f"Compiling {contract_name}...")
    
    with open(contract_path, 'r') as file:
        source_code = file.read()
    
    compiled_sol = compile_standard(
        {
            "language": "Solidity",
            "sources": {
                contract_name + ".sol": {"content": source_code}
            },
            "settings": {
                "optimizer": {"enabled": True, "runs": 200},
                "viaIR": True,
                "outputSelection": {
                    "*": {"*": ["abi", "evm.bytecode.object"]}
                }
            }
        },
        solc_version="0.8.20",
        base_path="/workspace/blockchain/contracts"
    )
    
    contract_interface = compiled_sol['contracts'][contract_name + '.sol'][contract_name]
    return contract_interface

def deploy_contract(contract_interface, contract_name, *args):
    """Deploy a contract to Sepolia testnet"""
    logger.info(f"Deploying {contract_name}...")
    
    # Get contract factory
    contract_factory = web3.eth.contract(
        abi=contract_interface['abi'],
        bytecode=contract_interface['evm']['bytecode']['object']
    )
    
    # Estimate gas
    try:
        gas_estimate = contract_factory.constructor(*args).estimate_gas()
        logger.info(f"Estimated gas for {contract_name}: {gas_estimate}")
    except Exception as e:
        logger.error(f"Gas estimation failed for {contract_name}: {e}")
        gas_estimate = 8000000  # Increased fallback gas limit
    
    # Build transaction with higher gas price for Sepolia
    transaction = contract_factory.constructor(*args).build_transaction({
        'from': account.address,
        'nonce': web3.eth.get_transaction_count(account.address),
        'gas': gas_estimate,
        'gasPrice': int(web3.eth.gas_price * 1.2),  # 20% higher gas price
        'chainId': 11155111  # Sepolia chain ID
    })
    
    # Sign transaction
    signed_txn = account.sign_transaction(transaction)
    
    # Send transaction
    tx_hash = web3.eth.send_raw_transaction(signed_txn.raw_transaction)
    logger.info(f"Transaction sent for {contract_name}: {tx_hash.hex()}")
    
    # Wait for transaction receipt
    tx_receipt = web3.eth.wait_for_transaction_receipt(tx_hash)
    
    if tx_receipt.status == 1:
        contract_address = tx_receipt.contract_address
        logger.info(f"✅ {contract_name} deployed successfully!")
        logger.info(f"   Address: {contract_address}")
        logger.info(f"   Gas used: {tx_receipt.gas_used}")
        logger.info(f"   Etherscan: https://sepolia.etherscan.io/address/{contract_address}")
        return contract_address
    else:
        logger.error(f"❌ Deployment failed for {contract_name}")
        logger.error(f"Transaction: https://sepolia.etherscan.io/tx/{tx_hash.hex()}")
        return None

def main():
    """Main deployment function"""
    logger.info("🚀 Starting STOCKON Smart Contracts Deployment")
    logger.info("=" * 60)
    
    # Contract deployment order and constructor arguments
    contracts = [
        ("InvestmentPool", "InvestmentPool", []),  # No constructor args
        ("PortfolioTracker", "PortfolioTracker", []),  # No constructor args  
        ("PredictionMarket", "PredictionMarket", []),  # No constructor args
        ("DeFiIntegration", "DeFiIntegration", [])  # No constructor args
    ]
    
    deployed_contracts = {}
    
    for contract_file, contract_name, args in contracts:
        try:
            contract_path = f"/workspace/blockchain/contracts/{contract_file}.sol"
            contract_interface = compile_contract(contract_path, contract_name)
            contract_address = deploy_contract(contract_interface, contract_name, *args)
            
            if contract_address:
                deployed_contracts[contract_name] = contract_address
            
            # Wait a bit between deployments
            import time
            time.sleep(2)
            
        except Exception as e:
            logger.error(f"Failed to deploy {contract_name}: {e}")
            continue
    
    # Save deployment results
    deployment_results = {
        "network": "Sepolia",
        "chain_id": 11155111,
        "deployment_account": account.address,
        "contracts": deployed_contracts,
        "deployment_timestamp": web3.eth.block_number
    }
    
    with open('/workspace/blockchain/deployment-results.json', 'w') as f:
        json.dump(deployment_results, f, indent=2)
    
    logger.info("=" * 60)
    logger.info("🎉 Deployment Summary:")
    logger.info(f"Network: Sepolia Testnet")
    logger.info(f"Deployed by: {account.address}")
    logger.info(f"Block Number: {web3.eth.block_number}")
    
    for contract_name, address in deployed_contracts.items():
        logger.info(f"{contract_name}: {address}")
    
    logger.info("=" * 60)
    logger.info("📄 Deployment results saved to deployment-results.json")
    
    return deployed_contracts

if __name__ == "__main__":
    main()
