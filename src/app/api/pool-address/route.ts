import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, parseAbi } from 'viem';
import { sepolia } from 'viem/chains';

const FACTORY_ABI = parseAbi([
  'function allPairs(uint256) view returns (address)',
]);

const UNISWAP_V2_FACTORY = '0x7E0987E5b3a30e3f2828572Bb659A548460a3003';

const client = createPublicClient({
  chain: sepolia,
  transport: http(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const index = searchParams.get('index');

    if (!index) {
      return NextResponse.json({ error: 'Index parameter is required' }, { status: 400 });
    }

    const pairAddress = await client.readContract({
      address: UNISWAP_V2_FACTORY as `0x${string}`,
      abi: FACTORY_ABI,
      functionName: 'allPairs',
      args: [BigInt(index)],
    });

    return NextResponse.json({ address: pairAddress });
  } catch (error) {
    console.error('Error fetching pool address:', error);
    return NextResponse.json({ error: 'Failed to fetch pool address' }, { status: 500 });
  }
} 