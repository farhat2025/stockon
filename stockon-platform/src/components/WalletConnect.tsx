import { useWeb3 } from '../contexts/Web3Context';
import { Wallet, AlertCircle, CheckCircle } from 'lucide-react';

export const WalletConnect = () => {
  const { address, isConnected, isCorrectNetwork, connectWallet, disconnectWallet, switchToSepolia } = useWeb3();

  if (!isConnected) {
    return (
      <button
        onClick={connectWallet}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
      >
        <Wallet className="w-5 h-5" />
        Connect Wallet
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {!isCorrectNetwork && (
        <button
          onClick={switchToSepolia}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-sm transition-colors"
        >
          <AlertCircle className="w-4 h-4" />
          Switch to Sepolia
        </button>
      )}
      
      <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
        {isCorrectNetwork ? (
          <CheckCircle className="w-4 h-4 text-green-600" />
        ) : (
          <AlertCircle className="w-4 h-4 text-orange-600" />
        )}
        <span className="text-sm font-mono">
          {address.slice(0, 6)}...{address.slice(-4)}
        </span>
      </div>

      <button
        onClick={disconnectWallet}
        className="text-sm text-gray-600 hover:text-gray-900"
      >
        Disconnect
      </button>
    </div>
  );
};
