'use client';

import { useAccount } from 'wagmi';
import { sepolia } from 'wagmi/chains';

export default function NetworkStatus() {
  const { chainId, isConnected } = useAccount();

  if (!isConnected) {
    return null;
  }

  const isSepolia = chainId === sepolia.id;

  return (
    <div className="flex items-center space-x-2">
      <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
        isSepolia 
          ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
          : 'bg-red-500/20 text-red-400 border border-red-500/30'
      }`}>
        <div className={`w-2 h-2 rounded-full ${
          isSepolia ? 'bg-green-400' : 'bg-red-400'
        }`}></div>
        <span>{isSepolia ? 'Sepolia' : 'Wrong Network'}</span>
      </div>
    </div>
  );
} 