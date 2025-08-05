'use client';

import { useState, useEffect } from 'react';
import { Pool } from '@/hooks/usePools';

export default function PoolList() {
  const [pools, setPools] = useState<Pool[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPoolData = async () => {
      try {
        setIsLoading(true);
        
        // 실제 Sepolia 풀 주소들
        const poolAddresses = [
          '0x3289680dD4d6C10bb19b899729cda5eEF58AEfF1', // USDC/ETH (Uniswap)
          '0xda2FF0aE93E71fbA6887AC9A29D6b9939CdeC4DA'  // DKP-USDC (우리가 만든 풀)
        ];

        // 각 풀의 데이터를 API로 가져오기
        const poolPromises = poolAddresses.map(async (address, index) => {
          try {
            const response = await fetch(`/api/pool-data?address=${address}`);
            if (!response.ok) {
              throw new Error(`Failed to fetch pool data for ${address}`);
            }
            const poolData = await response.json();
            
            return {
              id: index + 1,
              address: address,
              pair: poolData.pair || 'Unknown',
              token1Icon: poolData.token1Icon || '🔵',
              token2Icon: poolData.token2Icon || '💎',
              protocol: poolData.protocol || 'Dark Pool',
              feeTier: poolData.feeTier || '0.3%',
              tvl: poolData.tvl || '$0',
              poolApr: poolData.poolApr || '0%',
              rewardApr: poolData.rewardApr || '0%',
              volume1d: poolData.volume1d || '$0',
              volume30d: poolData.volume30d || '$0',
              volumeTvlRatio: poolData.volumeTvlRatio || '0',
              token0Address: poolData.token0Address || '',
              token1Address: poolData.token1Address || '',
              reserve0: poolData.reserve0 || '0',
              reserve1: poolData.reserve1 || '0'
            };
          } catch (error) {
            console.error(`Error fetching pool data for ${address}:`, error);
            // 에러 시 기본 데이터 반환
            return {
              id: index + 1,
              address: address,
              pair: index === 0 ? 'USDC/ETH' : 'DKP-USDC',
              token1Icon: index === 0 ? '💎' : '🟡',
              token2Icon: index === 0 ? '🔵' : '💎',
              protocol: 'Dark Pool',
              feeTier: '0.3%',
              tvl: '$0',
              poolApr: '0%',
              rewardApr: '0%',
              volume1d: '$0',
              volume30d: '$0',
              volumeTvlRatio: '0',
              token0Address: '',
              token1Address: '',
              reserve0: '0',
              reserve1: '0'
            };
          }
        });

        const poolResults = await Promise.all(poolPromises);
        setPools(poolResults);
      } catch (error) {
        console.error('Error fetching pools:', error);
        setPools([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPoolData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white/60">Loading pools...</div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-white">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-3 px-2">#</th>
            <th className="text-left py-3 px-2">Pool</th>
            <th className="text-left py-3 px-2">Protocol</th>
            <th className="text-left py-3 px-2">Fee Tier</th>
            <th className="text-left py-3 px-2 cursor-pointer hover:text-pink-400">
              ↓ TVL
            </th>
            <th className="text-left py-3 px-2">Pool APR</th>
            <th className="text-left py-3 px-2">Reward APR</th>
            <th className="text-left py-3 px-2">1D Volume</th>
            <th className="text-left py-3 px-2">30D Volume</th>
            <th className="text-left py-3 px-2">1D Vol/TVL</th>
          </tr>
        </thead>
        <tbody>
          {pools.map((pool) => (
            <tr key={pool.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
              <td className="py-3 px-2 text-white/60">{pool.id}</td>
              <td className="py-3 px-2">
                <div className="flex items-center space-x-2">
                  <span>{pool.token1Icon}</span>
                  <span>{pool.token2Icon}</span>
                  <span className="font-medium">{pool.pair}</span>
                </div>
              </td>
              <td className="py-3 px-2 text-white/80">{pool.protocol}</td>
              <td className="py-3 px-2 text-white/80">{pool.feeTier}</td>
              <td className="py-3 px-2 font-medium">{pool.tvl}</td>
              <td className="py-3 px-2 text-white/80">{pool.poolApr}</td>
              <td className="py-3 px-2">
                {pool.rewardApr ? (
                  <div className="flex items-center space-x-1">
                    <span className="text-pink-400">{pool.rewardApr}</span>
                    <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                  </div>
                ) : (
                  <span className="text-white/40">-</span>
                )}
              </td>
              <td className="py-3 px-2 text-white/80">{pool.volume1d}</td>
              <td className="py-3 px-2 text-white/80">{pool.volume30d}</td>
              <td className="py-3 px-2 text-white/80">{pool.volumeTvlRatio}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
} 