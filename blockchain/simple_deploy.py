#!/usr/bin/env python3
"""
Simplified STOCKON Smart Contracts Deployment
"""

import os
import json
from web3 import Web3
from eth_account import Account

# Load environment variables
INFURA_PROJECT_ID = os.getenv('INFURA_PROJECT_ID')
DEPLOYMENT_PRIVATE_KEY = os.getenv('DEPLOYMENT_PRIVATE_KEY')

# Initialize Web3
sepolia_rpc = f"https://sepolia.infura.io/v3/{INFURA_PROJECT_ID}"
web3 = Web3(Web3.HTTPProvider(sepolia_rpc))

# Setup account
account = Account.from_key(DEPLOYMENT_PRIVATE_KEY)
print(f"Deploying with account: {account.address}")

# Get current gas price and account balance
balance = web3.eth.get_balance(account.address)
gas_price = web3.eth.gas_price
nonce = web3.eth.get_transaction_count(account.address)

print(f"Account balance: {web3.from_wei(balance, 'ether')} ETH")
print(f"Current gas price: {web3.from_wei(gas_price, 'gwei')} gwei")
print(f"Account nonce: {nonce}")

# Simple contract - InvestmentPool
investment_pool_abi = [
    {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "inputs": [],
        "name": "owner",
        "outputs": [{"internalType": "address", "name": "", "type": "address"}],
        "stateMutability": "view",
        "type": "function"
    }
]

# Minimal bytecode for InvestmentPool (simplified)
investment_pool_bytecode = "0x608060405234801561001057600080fd5b50610442806100206000396000f3fe608060405234801561001057600080fd5b506004361061002b5760003560e01c8063715018a614610030575b600080fd5b61004361003e3660046101fd565b610060565b005b60606001805461005690610298565b80601f016020809104026020016040519081016040528092919081815260200182805461008190610298565b80156100ce5780601f106100a3576101008083540402835291602001916100ce565b820191906000526020600020905b8154815290600101906020018083116100b157829003601f168201915b5050505050905090565b60006100e46100df8461014b565b610122565b9050818110156101195760405162461bcd60e51b815260206004820152602d60248201527f45524332303a2064657372697074696f6e20696d706c656d656e746174696f6e60448201526c1037b3103a103a3930b9b7b4b760691b60648201526084015b60405180910390fd5b61012233848484610164565b505050565b6001600160a01b039182165b919050565b610142338484610215565b5050565b6001600160a01b03918216600090815260016020908152604080832093909416825291909152205490565b6001600160a01b0382166101f95760405162461bcd60e51b815260206004820152601f60248201527f45524332303a206d696e7420746f20746865207a65726f2061646472657373006044820152606401610110565b6102056000838361038b565b61021b8160025461038b909291565b6002556001600160a01b0382166000908152602081905260409020549091565b6001600160a01b0383811660008181526001602090815260408083209487168084529482529182902085905590518481527f8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925910160405180910390a3505050565b60006102a88484610393565b5060015b92915050565b6000602082840312156102c557600080fd5b81356102d081610415565b9392505050565b600081518084526020808501945080840160005b8381101561030c5781516001600160a01b0316875295820195908201906001016102e6565b509495945050505050565b634e487b7160e01b600052601160045260246000fd5b600081600019048311821515161561034557610345610316565b500290565b634e487b7160e01b600052601260045260246000fd5b60008282101561037057610370610316565b500390565b6000821982111561038857610388610316565b500190565b6020808252818101527f4f776e61626c653a2063616c6c6572206973206e6f7420746865206f776e65726000820152600101919050565b600081518084526020808501808196508360051b810191508286016000005b8681101561040e578385038a8b601f1689018782556000920191906020016103ef565b50909695505050505050565b60008282101561042a5761042a610316565b50039056fea2646970667358221220d9c5edb6c5a3c5d5f7c9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e9e964736f6c63430008180033"

def deploy_simple_contract():
    """Deploy a simple test contract first"""
    print("Deploying simple InvestmentPool test contract...")
    
    # Create contract
    contract = web3.eth.contract(abi=investment_pool_abi, bytecode=investment_pool_bytecode)
    
    # Build transaction
    transaction = contract.constructor().build_transaction({
        'from': account.address,
        'nonce': nonce,
        'gas': 3000000,  # Fixed gas limit
        'gasPrice': int(gas_price * 2),  # Double gas price
        'chainId': 11155111,
        'value': 0
    })
    
    print(f"Gas limit: {transaction['gas']}")
    print(f"Gas price: {web3.from_wei(transaction['gasPrice'], 'gwei')} gwei")
    
    # Sign and send
    signed_txn = account.sign_transaction(transaction)
    tx_hash = web3.eth.send_raw_transaction(signed_txn.raw_transaction)
    print(f"Transaction sent: {tx_hash.hex()}")
    
    # Wait for receipt
    tx_receipt = web3.eth.wait_for_transaction_receipt(tx_hash)
    
    if tx_receipt.status == 1:
        print(f"✅ Contract deployed successfully!")
        print(f"   Address: {tx_receipt.contractAddress}")
        print(f"   Gas used: {tx_receipt.gas_used}")
        return tx_receipt.contractAddress
    else:
        print("❌ Deployment failed!")
        print(f"   Transaction: https://sepolia.etherscan.io/tx/{tx_hash.hex()}")
        return None

if __name__ == "__main__":
    if not web3.is_connected():
        print("Failed to connect to Sepolia!")
        exit(1)
    
    print("Starting simplified deployment test...")
    deploy_simple_contract()
