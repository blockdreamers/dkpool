'use client';

import { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import PoolList from '@/components/PoolList';
import SwapInterface from '@/components/SwapInterface';
import TransactionHistory from '@/components/TransactionHistory';
import NetworkGuard from '@/components/NetworkGuard';
import NetworkStatus from '@/components/NetworkStatus';


export default function Dashboard() {
  const { isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'pools' | 'transactions'>('pools');

  return (
    <NetworkGuard>
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-black">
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

        <div className="relative z-10">
          {/* Header */}
          <header className="flex justify-between items-center p-6">
                         <div className="flex items-center space-x-4">
               <h1 className="text-2xl font-bold text-white">Dark Pool</h1>
               <span className="text-white/60">UNIVERSE</span>
             </div>
            <div className="flex items-center space-x-4">
              <NetworkStatus />
              <ConnectButton />
            </div>
          </header>

          {/* Main Content */}
          <main className="container mx-auto px-6 pb-6">
            {!isConnected ? (
              <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                                     <h2 className="text-2xl font-bold text-white mb-4">Connect Your Wallet</h2>
                   <p className="text-white/60 mb-6">Connect your wallet to start trading on Dark Pool Universe</p>
                  <ConnectButton />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Swap Interface */}
                <div className="lg:col-span-1">
                  <SwapInterface />
                </div>

                {/* Pool List and Transactions */}
                <div className="lg:col-span-2">
                  <div className="bg-black/20 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                    {/* Tab Navigation */}
                    <div className="flex space-x-4 mb-6">
                      <button
                        onClick={() => setActiveTab('pools')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          activeTab === 'pools'
                            ? 'bg-pink-500 text-white'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        Pools
                      </button>
                      <button
                        onClick={() => setActiveTab('transactions')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          activeTab === 'transactions'
                            ? 'bg-pink-500 text-white'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        Transactions
                      </button>

                    </div>

                    {/* Tab Content */}
                    {activeTab === 'pools' ? (
                      <PoolList />
                    ) : (
                      <TransactionHistory />
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </NetworkGuard>
  );
} 