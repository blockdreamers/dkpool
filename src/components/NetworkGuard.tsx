'use client';

import { useAccount, useSwitchChain } from 'wagmi';
import { sepolia } from 'wagmi/chains';

export default function NetworkGuard({ children }: { children: React.ReactNode }) {
  const { chainId, isConnected } = useAccount();
  const { switchChain } = useSwitchChain();

  // 연결되지 않은 경우 그대로 렌더링
  if (!isConnected) {
    return <>{children}</>;
  }

  // Sepolia가 아닌 경우 네트워크 변경 안내
  if (chainId !== sepolia.id) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-black flex items-center justify-center">
        <div className="absolute inset-0">
          {/* Starry background */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.1)_1px,transparent_1px),radial-gradient(circle_at_70%_70%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:60px_60px]"></div>
          </div>
          
          {/* Planet */}
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-t from-blue-600 to-blue-400 rounded-full opacity-30 blur-xl"></div>
          
          {/* Sun */}
          <div className="absolute top-20 right-20 w-32 h-32 bg-yellow-400 rounded-full opacity-60 blur-lg"></div>
        </div>

        <div className="relative z-10 bg-black/20 backdrop-blur-sm rounded-2xl border border-white/10 p-8 max-w-md text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
                         <h2 className="text-2xl font-bold text-white mb-2">Wrong Network</h2>
             <p className="text-white/60">
               Dark Pool Universe only supports Sepolia testnet. Please switch to Sepolia to continue.
             </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => switchChain({ chainId: sepolia.id })}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
            >
              Switch to Sepolia
            </button>
            
            <div className="text-sm text-white/40">
              <p>Current Network: {chainId}</p>
              <p>Required Network: {sepolia.id} (Sepolia)</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Sepolia인 경우 정상 렌더링
  return <>{children}</>;
} 