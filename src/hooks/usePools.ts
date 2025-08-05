'use client';

import { useReadContract, useAccount } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { USER_CREATED_POOLS } from '@/config/pools';

// Uniswap V2 Factory ABI (간단한 버전)
const FACTORY_ABI = [
  {
    "inputs": [],
    "name": "allPairsLength",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"type": "uint256"}],
    "name": "allPairs",
    "outputs": [{"type": "address"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// Uniswap V2 Pair ABI (간단한 버전)
const PAIR_ABI = [
  {
    "inputs": [],
    "name": "token0",
    "outputs": [{"type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "token1",
    "outputs": [{"type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getReserves",
    "outputs": [
      {"type": "uint112"},
      {"type": "uint112"},
      {"type": "uint32"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// Sepolia의 실제 Uniswap V2 Factory 주소
const UNISWAP_V2_FACTORY = '0x7E0987E5b3a30e3f2828572Bb659A548460a3003';

// ERC20 토큰 ABI (간단한 버전)
const ERC20_ABI = [
  {
    "inputs": [],
    "name": "name",
    "outputs": [{"type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [{"type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "decimals",
    "outputs": [{"type": "uint8"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

export interface Pool {
  id: number;
  pair: string;
  protocol: string;
  feeTier: string;
  tvl: string;
  poolApr: string;
  rewardApr?: string;
  volume1d: string;
  volume30d: string;
  volumeTvlRatio: string;
  token1Icon: string;
  token2Icon: string;
  address: string;
  token0Address: string;
  token1Address: string;
  reserve0: string;
  reserve1: string;
}

export function usePools() {
  const { chainId } = useAccount();

  // Factory에서 총 풀 개수 가져오기
  const { data: allPairsLength } = useReadContract({
    address: UNISWAP_V2_FACTORY,
    abi: FACTORY_ABI,
    functionName: 'allPairsLength',
    chainId: sepolia.id,
  });

  // 실제 풀 데이터를 가져오는 함수
  const fetchPoolData = async (pairIndex: number): Promise<Pool | null> => {
    try {
      // Factory에서 풀 주소 가져오기
      const pairAddress = await fetch(`/api/pool-address?index=${pairIndex}`);
      const { address } = await pairAddress.json();

      if (!address) return null;

      // 풀 정보 가져오기
      const poolData = await fetch(`/api/pool-data?address=${address}`);
      const pool = await poolData.json();

      return pool;
    } catch (error) {
      console.error('Error fetching pool data:', error);
      return null;
    }
  };

  // 사용자가 만든 풀들만 가져오기
  const getRecentPools = async (): Promise<Pool[]> => {
    if (USER_CREATED_POOLS.length === 0) {
      return getMockPools(); // 사용자가 만든 풀이 없으면 목업 데이터 반환
    }

    const pools: Pool[] = [];
    
    for (const poolAddress of USER_CREATED_POOLS) {
      try {
        const poolData = await fetch(`/api/pool-data?address=${poolAddress}`);
        const pool = await poolData.json();
        if (pool && !pool.error) {
          pools.push(pool);
        }
      } catch (error) {
        console.error('Error fetching user pool:', error);
      }
    }

    return pools.length > 0 ? pools : getMockPools();
  };

  return {
    allPairsLength,
    getRecentPools,
    isLoading: false,
  };
}

// 목업 데이터 (실제 풀이 없을 때 사용)
function getMockPools(): Pool[] {
  return [
    {
      id: 1,
      pair: 'WISE/ETH',
      protocol: 'v2',
      feeTier: '0.3%',
      tvl: 'US$220M',
      poolApr: '0.00%',
      rewardApr: undefined,
      volume1d: 'US$1.4K',
      volume30d: 'US$350K',
      volumeTvlRatio: '<0.01',
      token1Icon: '💎',
      token2Icon: '🔵',
      address: '0x0000000000000000000000000000000000000000',
      token0Address: '0x0000000000000000000000000000000000000000',
      token1Address: '0x0000000000000000000000000000000000000000',
      reserve0: '0',
      reserve1: '0'
    },
    {
      id: 2,
      pair: 'WBTC/USDC',
      protocol: 'v2',
      feeTier: '0.3%',
      tvl: 'US$110M',
      poolApr: '12.94%',
      rewardApr: undefined,
      volume1d: 'US$12.5M',
      volume30d: 'US$490M',
      volumeTvlRatio: '0.12',
      token1Icon: '🟡',
      token2Icon: '🔷',
      address: '0x0000000000000000000000000000000000000000',
      token0Address: '0x0000000000000000000000000000000000000000',
      token1Address: '0x0000000000000000000000000000000000000000',
      reserve0: '0',
      reserve1: '0'
    },
    {
      id: 3,
      pair: 'ETH/USDC',
      protocol: 'v2',
      feeTier: '0.3%',
      tvl: 'US$110M',
      poolApr: '22.02%',
      rewardApr: '+5.98%',
      volume1d: 'US$130M',
      volume30d: 'US$5.28B',
      volumeTvlRatio: '1.21',
      token1Icon: '🔵',
      token2Icon: '🔷',
      address: '0x0000000000000000000000000000000000000000',
      token0Address: '0x0000000000000000000000000000000000000000',
      token1Address: '0x0000000000000000000000000000000000000000',
      reserve0: '0',
      reserve1: '0'
    }
  ];
} 