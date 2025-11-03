import { ethers } from 'ethers';

const POLYGON_NETWORK = {
  chainId: '0x89', // 137 in hex
  chainName: 'Polygon Mainnet',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  rpcUrls: ['https://polygon-rpc.com/'],
  blockExplorerUrls: ['https://polygonscan.com/'],
};

export class BlockchainService {
  private provider: ethers.providers.Web3Provider | null = null;
  private signer: ethers.Signer | null = null;

  async connectWallet(): Promise<string> {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    try {
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      this.provider = new ethers.providers.Web3Provider(window.ethereum);
      this.signer = this.provider.getSigner();
      
      await this.switchToPolygon();
      
      return accounts[0];
    } catch (error: any) {
      throw new Error(`Failed to connect wallet: ${error.message}`);
    }
  }

  async switchToPolygon(): Promise<void> {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: POLYGON_NETWORK.chainId }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [POLYGON_NETWORK],
          });
        } catch (addError) {
          throw new Error('Failed to add Polygon network');
        }
      } else {
        throw new Error('Failed to switch to Polygon network');
      }
    }
  }

  async getWalletAddress(): Promise<string | null> {
    if (!this.provider) {
      return null;
    }
    
    try {
      const signer = this.provider.getSigner();
      return await signer.getAddress();
    } catch (error) {
      return null;
    }
  }

  async getBalance(address: string): Promise<string> {
    if (!this.provider) {
      throw new Error('Provider not initialized');
    }

    const balance = await this.provider.getBalance(address);
    return ethers.utils.formatEther(balance);
  }

  async createEscrow(
    receiverAddress: string,
    amount: number,
    token: string
  ): Promise<string> {
    if (!this.signer) {
      throw new Error('Wallet not connected');
    }

    // Simulate escrow creation - replace with actual smart contract interaction
    const tx = await this.signer.sendTransaction({
      to: receiverAddress,
      value: ethers.utils.parseEther('0'), // For demo purposes
    });

    await tx.wait();
    return tx.hash;
  }

  async approveRelease(escrowId: string): Promise<string> {
    if (!this.signer) {
      throw new Error('Wallet not connected');
    }

    // Simulate approval - replace with actual smart contract interaction
    const message = `Approve escrow release: ${escrowId}`;
    const signature = await this.signer.signMessage(message);
    return signature;
  }

  async refundEscrow(escrowId: string): Promise<string> {
    if (!this.signer) {
      throw new Error('Wallet not connected');
    }

    // Simulate refund - replace with actual smart contract interaction
    const message = `Refund escrow: ${escrowId}`;
    const signature = await this.signer.signMessage(message);
    return signature;
  }

  async getTransactionReceipt(txHash: string) {
    if (!this.provider) {
      throw new Error('Provider not initialized');
    }

    return await this.provider.getTransactionReceipt(txHash);
  }

  getExplorerUrl(txHash: string): string {
    return `https://polygonscan.com/tx/${txHash}`;
  }
}

export const blockchainService = new BlockchainService();

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: any;
  }
}
