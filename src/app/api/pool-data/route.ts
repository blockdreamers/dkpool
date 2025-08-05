import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, parseAbi } from 'viem';
import { sepolia } from 'viem/chains';

const PAIR_ABI = parseAbi([
  'function token0() view returns (address)',
  'function token1() view returns (address)',
  'function getReserves() view returns (uint112, uint112, uint32)',
  'function totalSupply() view returns (uint256)',
]);

const ERC20_ABI = parseAbi([
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
]);

const client = createPublicClient({
  chain: sepolia,
  transport: http(),
});

// 토큰 아이콘 매핑
const TOKEN_ICONS: { [key: string]: string } = {
  'WETH': '🔵',
  'USDC': '💎',
  'WBTC': '🟡',
  'WISE': '💎',
  'USDT': '🟢',
  'DAI': '🟡',
  'UNI': '🟣',
  'LINK': '🔵',
  'AAVE': '🔴',
  'COMP': '🟡',
  'DKP': '🟡',
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json({ error: 'Address parameter is required' }, { status: 400 });
    }

    console.log(`🔍 Fetching pool data for address: ${address}`);

    // 풀 정보 가져오기 (에러 처리 개선)
    let token0Address, token1Address, reserves, totalSupply;
    
    try {
      [token0Address, token1Address, reserves, totalSupply] = await Promise.all([
        client.readContract({
          address: address as `0x${string}`,
          abi: PAIR_ABI,
          functionName: 'token0',
        }),
        client.readContract({
          address: address as `0x${string}`,
          abi: PAIR_ABI,
          functionName: 'token1',
        }),
        client.readContract({
          address: address as `0x${string}`,
          abi: PAIR_ABI,
          functionName: 'getReserves',
        }),
        client.readContract({
          address: address as `0x${string}`,
          abi: PAIR_ABI,
          functionName: 'totalSupply',
        }),
      ]);
    } catch (error) {
      console.error(`❌ Error fetching pool data for ${address}:`, error);
      return NextResponse.json({ 
        error: `Failed to fetch pool data for ${address}`,
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    // 토큰 정보 가져오기
    const [token0Symbol, token1Symbol, token0Decimals, token1Decimals] = await Promise.all([
      client.readContract({
        address: token0Address,
        abi: ERC20_ABI,
        functionName: 'symbol',
      }).catch(() => 'UNKNOWN'),
      client.readContract({
        address: token1Address,
        abi: ERC20_ABI,
        functionName: 'symbol',
      }).catch(() => 'UNKNOWN'),
      client.readContract({
        address: token0Address,
        abi: ERC20_ABI,
        functionName: 'decimals',
      }).catch(() => 18),
      client.readContract({
        address: token1Address,
        abi: ERC20_ABI,
        functionName: 'decimals',
      }).catch(() => 18),
    ]);

    const [reserve0, reserve1] = reserves;

    // TVL 계산 (실제 가격 기반)
    const tvl = await calculateTVL(reserve0, reserve1, token0Symbol, token1Symbol, token0Decimals, token1Decimals);
    
    // 실제 거래량 계산 (이벤트 로그 분석)
    const volume1d = await getActualVolume(address, 1); // 1일
    const volume30d = await getActualVolume(address, 30); // 30일

    const pool = {
      id: 1, // 실제로는 인덱스 기반
      pair: `${token0Symbol}/${token1Symbol}`,
      protocol: 'DK POOL', // 브랜딩 변경
      feeTier: '0.3%',
      tvl: `US$${tvl}`,
      poolApr: await calculateAPR(reserve0, reserve1, address, token0Symbol, token1Symbol, token0Decimals, token1Decimals),
      rewardApr: undefined,
      volume1d: `US$${volume1d}`,
      volume30d: `US$${volume30d}`,
      volumeTvlRatio: calculateVolumeRatio(volume1d, tvl),
      token1Icon: TOKEN_ICONS[token0Symbol] || '🔵',
      token2Icon: TOKEN_ICONS[token1Symbol] || '💎',
      address,
      token0Address,
      token1Address,
      reserve0: reserve0.toString(),
      reserve1: reserve1.toString(),
      // 추가 정보
      totalSupply: totalSupply.toString(),
      token0Decimals: token0Decimals,
      token1Decimals: token1Decimals,
    };

    return NextResponse.json(pool);
  } catch (error) {
    console.error('Error fetching pool data:', error);
    return NextResponse.json({ error: 'Failed to fetch pool data' }, { status: 500 });
  }
}

// TVL 계산 (실제 가격 기반)
async function calculateTVL(reserve0: bigint, reserve1: bigint, token0Symbol: string, token1Symbol: string, token0Decimals: number, token1Decimals: number): Promise<string> {
  try {
    // CoinGecko API로 실제 가격 가져오기
    const prices = await getTokenPrices([token0Symbol, token1Symbol]);
    
    const price0 = prices[token0Symbol.toLowerCase()] || 1;
    const price1 = prices[token1Symbol.toLowerCase()] || 1;

    const tvl0 = Number(reserve0) / Math.pow(10, token0Decimals) * price0;
    const tvl1 = Number(reserve1) / Math.pow(10, token1Decimals) * price1;

    const totalTVL = tvl0 + tvl1;
    
    if (totalTVL >= 1000000) {
      return `${(totalTVL / 1000000).toFixed(1)}M`;
    } else if (totalTVL >= 1000) {
      return `${(totalTVL / 1000).toFixed(1)}K`;
    } else {
      return totalTVL.toFixed(2);
    }
  } catch (error) {
    console.error('Error fetching token prices:', error);
    // 폴백: 기본 가격 사용 (CoinGecko API 실패 시)
    console.log('⚠️ Using fallback prices due to API failure');
    const fallbackPrices: { [key: string]: number } = {
      'WETH': 3500, // 더 현실적인 ETH 가격
      'ETH': 3500,  // ETH도 동일하게
      'USDC': 1,
      'WBTC': 65000, // 더 현실적인 BTC 가격
      'DKP': 0.1,   // DKP 토큰 가격 추정
    };

    const price0 = fallbackPrices[token0Symbol] || 1;
    const price1 = fallbackPrices[token1Symbol] || 1;

    const decimals0 = token0Symbol === 'USDC' ? 6 : 18;
    const decimals1 = token1Symbol === 'USDC' ? 6 : 18;

    const tvl0 = Number(reserve0) / Math.pow(10, token0Decimals) * price0;
    const tvl1 = Number(reserve1) / Math.pow(10, token1Decimals) * price1;

    const totalTVL = tvl0 + tvl1;
    
    if (totalTVL >= 1000000) {
      return `${(totalTVL / 1000000).toFixed(1)}M`;
    } else if (totalTVL >= 1000) {
      return `${(totalTVL / 1000).toFixed(1)}K`;
    } else {
      return totalTVL.toFixed(2);
    }
  }
}

// CoinGecko API로 토큰 가격 가져오기
async function getTokenPrices(symbols: string[]): Promise<{ [key: string]: number }> {
  try {
    console.log('🔍 Fetching real-time prices from CoinGecko...');
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum,usd-coin,wrapped-bitcoin,dai,tether&vs_currencies=usd');
    
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📊 CoinGecko response:', data);
    
    const priceMap: { [key: string]: number } = {};
    
    // 심볼을 CoinGecko ID로 매핑
    const symbolToId: { [key: string]: string } = {
      'WETH': 'ethereum',
      'ETH': 'ethereum', // ETH도 ethereum으로 매핑
      'USDC': 'usd-coin',
      'WBTC': 'wrapped-bitcoin',
      'DAI': 'dai',
      'USDT': 'tether',
    };

    symbols.forEach(symbol => {
      const id = symbolToId[symbol];
      if (id && data[id]) {
        const price = data[id].usd;
        priceMap[symbol.toLowerCase()] = price;
        console.log(`💰 ${symbol} price: $${price}`);
      }
    });

    return priceMap;
  } catch (error) {
    console.error('❌ Error fetching prices from CoinGecko:', error);
    return {};
  }
}

// 실제 APR 계산
async function calculateAPR(reserve0: bigint, reserve1: bigint, poolAddress: string, token0Symbol: string, token1Symbol: string, token0Decimals: number, token1Decimals: number): Promise<string> {
  try {
    // 24시간 동안의 수수료 수익 계산
    const volume1d = await getActualVolume(poolAddress, 1);
    const volumeUSD = parseFloat(volume1d.replace('M', '000000').replace('K', '000'));
    
    // 수수료율 (0.3%)
    const feeRate = 0.003;
    const dailyFees = volumeUSD * feeRate;
    
    // 실제 가격으로 TVL 계산
    const prices = await getTokenPrices([token0Symbol, token1Symbol]);
    const price0 = prices[token0Symbol.toLowerCase()] || 1;
    const price1 = prices[token1Symbol.toLowerCase()] || 1;
    
    const tvl0 = Number(reserve0) / Math.pow(10, token0Decimals) * price0;
    const tvl1 = Number(reserve1) / Math.pow(10, token1Decimals) * price1;
    const tvlUSD = tvl0 + tvl1;
    
    if (tvlUSD === 0) return '0%';
    
    // 연간 수수료 수익률
    const annualFees = dailyFees * 365;
    const apr = (annualFees / tvlUSD) * 100;
    
    return `${Math.min(apr, 100).toFixed(2)}%`;
  } catch (error) {
    console.error('Error calculating APR:', error);
    // 폴백: 기본 APR
    return '5.00%';
  }
}

// 실제 거래량 계산 (이벤트 로그 분석)
async function getActualVolume(poolAddress: string, days: number): Promise<string> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const fromBlock = now - (days * 24 * 60 * 60); // days일 전

    // Swap 이벤트 로그 가져오기
    const logs = await client.getLogs({
      address: poolAddress as `0x${string}`,
      event: {
        type: 'event',
        name: 'Swap',
        inputs: [
          { type: 'address', name: 'sender', indexed: true },
          { type: 'uint256', name: 'amount0In', indexed: false },
          { type: 'uint256', name: 'amount1In', indexed: false },
          { type: 'uint256', name: 'amount0Out', indexed: false },
          { type: 'uint256', name: 'amount1Out', indexed: false },
          { type: 'address', name: 'to', indexed: true },
        ],
      },
      fromBlock: BigInt(fromBlock),
      toBlock: 'latest',
    });

    // 거래량 계산
    let totalVolume = 0;
    for (const log of logs) {
      const amount0In = Number(log.args.amount0In || 0);
      const amount1In = Number(log.args.amount1In || 0);
      const amount0Out = Number(log.args.amount0Out || 0);
      const amount1Out = Number(log.args.amount1Out || 0);
      
      totalVolume += amount0In + amount1In + amount0Out + amount1Out;
    }

    // USDC 기준으로 변환 (간단한 추정)
    const volumeUSD = totalVolume / Math.pow(10, 6); // USDC decimals

    if (volumeUSD >= 1000000) {
      return `${(volumeUSD / 1000000).toFixed(1)}M`;
    } else if (volumeUSD >= 1000) {
      return `${(volumeUSD / 1000).toFixed(1)}K`;
    } else {
      return volumeUSD.toFixed(2);
    }
  } catch (error) {
    console.error('Error fetching actual volume:', error);
    // 폴백: 추정치 사용
    return estimateVolume(BigInt(0), BigInt(0));
  }
}

// 거래량 추정 (폴백용)
function estimateVolume(reserve0: bigint, reserve1: bigint): string {
  const baseVolume = Number(reserve0) / Math.pow(10, 18) * 0.1; // 예상 거래량
  if (baseVolume >= 1000000) {
    return `${(baseVolume / 1000000).toFixed(1)}M`;
  } else if (baseVolume >= 1000) {
    return `${(baseVolume / 1000).toFixed(1)}K`;
  } else {
    return baseVolume.toFixed(2);
  }
}

// 거래량/TVL 비율 계산
function calculateVolumeRatio(volume: string, tvl: string): string {
  const volumeNum = parseFloat(volume.replace('US$', '').replace('M', '000000').replace('K', '000'));
  const tvlNum = parseFloat(tvl.replace('US$', '').replace('M', '000000').replace('K', '000'));
  
  if (tvlNum === 0) return '<0.01';
  
  const ratio = volumeNum / tvlNum;
  return ratio < 0.01 ? '<0.01' : ratio.toFixed(2);
} 