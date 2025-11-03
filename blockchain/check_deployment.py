#!/usr/bin/env python3
"""
Get deployment transaction details
"""

import os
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

# Transaction hash from our successful deployment
tx_hash = "0xfa5198c6bd49b5ea407d41bb771508f39775c6d88bc738206e90dac00387f0d4"

print(f"Checking transaction: {tx_hash}")

# Get transaction receipt
tx_receipt = web3.eth.get_transaction_receipt(tx_hash)

if tx_receipt:
    print(f"✅ Transaction found!")
    print(f"   Status: {'Success' if tx_receipt['status'] == 1 else 'Failed'}")
    print(f"   Block: {tx_receipt['blockNumber']}")
    print(f"   Gas used: {tx_receipt['gasUsed']}")
    if tx_receipt['contractAddress']:
        print(f"   Contract address: {tx_receipt['contractAddress']}")
        print(f"   Etherscan: https://sepolia.etherscan.io/address/{tx_receipt['contractAddress']}")
    print(f"   From: {tx_receipt['from']}")
    print(f"   To: {tx_receipt['to']}")
else:
    print("Transaction not found!")
