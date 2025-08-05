'use client';

import { useState } from 'react';
import { USER_CREATED_POOLS, addUserPool, removeUserPool } from '@/config/pools';

export default function PoolManager() {
  const [newPoolAddress, setNewPoolAddress] = useState('');
  const [pools, setPools] = useState<string[]>(USER_CREATED_POOLS);

  const handleAddPool = () => {
    if (newPoolAddress && newPoolAddress.startsWith('0x')) {
      addUserPool(newPoolAddress);
      setPools([...USER_CREATED_POOLS]);
      setNewPoolAddress('');
    }
  };

  const handleRemovePool = (poolAddress: string) => {
    removeUserPool(poolAddress);
    setPools([...USER_CREATED_POOLS]);
  };

  return (
    <div className="bg-black/20 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
      <h3 className="text-lg font-bold text-white mb-4">Pool Manager</h3>
      
      {/* Add New Pool */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-white/80 mb-2">
          Add New Pool Address
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={newPoolAddress}
            onChange={(e) => setNewPoolAddress(e.target.value)}
            placeholder="0x..."
            className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          />
          <button
            onClick={handleAddPool}
            disabled={!newPoolAddress || !newPoolAddress.startsWith('0x')}
            className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </div>

      {/* Pool List */}
      <div>
        <h4 className="text-sm font-medium text-white/80 mb-2">Your Pools</h4>
        {pools.length === 0 ? (
          <p className="text-white/60 text-sm">No pools added yet.</p>
        ) : (
          <div className="space-y-2">
            {pools.map((poolAddress, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-white/80 text-sm font-mono">{poolAddress}</span>
                <button
                  onClick={() => handleRemovePool(poolAddress)}
                  className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/30 transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 