import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, parseAbi } from 'viem';
import { sepolia } from 'viem/chains';

const client = createPublicClient({
  chain: sepolia,
  transport: http(),
});

// DKP-ETH 풀 주소
const DKP_ETH_POOL_ADDRESS = '0xda2FF0aE93E71fbA6887AC9A29D6b9939CdeC4DA';

// DKP 토큰 주소
const DKP_TOKEN_ADDRESS = '0xf680bddc26f8730E55AD26515404156E85b9E9d9';

// WETH 토큰 주소
const WETH_TOKEN_ADDRESS = '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Fetching actual transactions from DKP-ETH pool...');

    // 최근 1000개 블록에서 Swap 이벤트 가져오기
    const currentBlock = await client.getBlockNumber();
    const fromBlock = currentBlock - BigInt(1000);

    // Swap 이벤트 로그 가져오기
    const logs = await client.getLogs({
      address: DKP_ETH_POOL_ADDRESS as `0x${string}`,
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
      fromBlock,
      toBlock: 'latest',
    });

    console.log(`📊 Found ${logs.length} swap events`);

    // 트랜잭션 데이터 변환
    const transactions = await Promise.all(
      logs.slice(-10).map(async (log, index) => {
        const block = await client.getBlock({ blockNumber: log.blockNumber });
        const timestamp = block.timestamp;
        
        const amount0In = Number(log.args.amount0In || 0);
        const amount1In = Number(log.args.amount1In || 0);
        const amount0Out = Number(log.args.amount0Out || 0);
        const amount1Out = Number(log.args.amount1Out || 0);
        
        // DKP와 ETH 수량 계산
        let dkpAmount = 0;
        let ethAmount = 0;
        
        if (amount0In > 0) {
          // amount0In이 DKP인 경우
          dkpAmount = amount0In / Math.pow(10, 18);
          ethAmount = amount1Out / Math.pow(10, 18);
        } else if (amount1In > 0) {
          // amount1In이 ETH인 경우
          ethAmount = amount1In / Math.pow(10, 18);
          dkpAmount = amount0Out / Math.pow(10, 18);
        }

        // USD 가치 계산 (간단한 추정)
        const ethPrice = 3600; // ETH 가격
        const dkpPrice = 0.1; // DKP 가격
        const usdValue = (ethAmount * ethPrice) + (dkpAmount * dkpPrice);

        return {
          id: index + 1,
          time: `${Math.floor((Date.now() / 1000 - Number(timestamp)) / 60)}m`,
          type: 'Swap',
          usd: `US$${usdValue.toFixed(2)}`,
          tokenAmount1: dkpAmount > 0 ? dkpAmount.toFixed(2) : ethAmount.toFixed(2),
          tokenAmount2: dkpAmount > 0 ? ethAmount.toFixed(2) : dkpAmount.toFixed(2),
          wallet: `${log.args.sender?.slice(0, 6)}...${log.args.sender?.slice(-4)}`,
          timestamp: Number(timestamp),
          transactionHash: log.transactionHash,
        };
      })
    );

    // 시간순으로 정렬 (최신순)
    transactions.sort((a, b) => b.timestamp - a.timestamp);

    console.log(`✅ Returning ${transactions.length} actual transactions`);

    return NextResponse.json({
      transactions,
      poolAddress: DKP_ETH_POOL_ADDRESS,
      totalEvents: logs.length,
    });

  } catch (error) {
    console.error('❌ Error fetching transactions:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch transactions',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 