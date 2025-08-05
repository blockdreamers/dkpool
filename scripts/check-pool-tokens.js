const { createPublicClient, http, parseAbi } = require('viem');
const { sepolia } = require('viem/chains');

// Uniswap V2 Pair ABI
const PAIR_ABI = parseAbi([
  'function token0() view returns (address)',
  'function token1() view returns (address)',
  'function getReserves() view returns (uint112, uint112, uint32)',
]);

// ERC20 Token ABI
const ERC20_ABI = parseAbi([
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
]);

const client = createPublicClient({
  chain: sepolia,
  transport: http(),
});

async function checkPoolTokens(poolAddress) {
  try {
    console.log('🔍 Checking pool tokens...');
    console.log(`Pool Address: ${poolAddress}`);
    console.log('=====================================');
    
    // Get token addresses
    const [token0, token1] = await Promise.all([
      client.readContract({
        address: poolAddress,
        abi: PAIR_ABI,
        functionName: 'token0',
      }),
      client.readContract({
        address: poolAddress,
        abi: PAIR_ABI,
        functionName: 'token1',
      }),
    ]);
    
    console.log(`Token0 Address: ${token0}`);
    console.log(`Token1 Address: ${token1}`);
    
    // Get token details
    const [token0Name, token0Symbol, token0Decimals, token1Name, token1Symbol, token1Decimals] = await Promise.all([
      client.readContract({
        address: token0,
        abi: ERC20_ABI,
        functionName: 'name',
      }),
      client.readContract({
        address: token0,
        abi: ERC20_ABI,
        functionName: 'symbol',
      }),
      client.readContract({
        address: token0,
        abi: ERC20_ABI,
        functionName: 'decimals',
      }),
      client.readContract({
        address: token1,
        abi: ERC20_ABI,
        functionName: 'name',
      }),
      client.readContract({
        address: token1,
        abi: ERC20_ABI,
        functionName: 'symbol',
      }),
      client.readContract({
        address: token1,
        abi: ERC20_ABI,
        functionName: 'decimals',
      }),
    ]);
    
    console.log('\n📊 Pool Information:');
    console.log('=====================================');
    console.log(`Token0: ${token0Name} (${token0Symbol})`);
    console.log(`  Address: ${token0}`);
    console.log(`  Decimals: ${token0Decimals}`);
    console.log('');
    console.log(`Token1: ${token1Name} (${token1Symbol})`);
    console.log(`  Address: ${token1}`);
    console.log(`  Decimals: ${token1Decimals}`);
    console.log('=====================================');
    
    // Try to get reserves (optional)
    try {
      const [reserve0, reserve1] = await client.readContract({
        address: poolAddress,
        abi: PAIR_ABI,
        functionName: 'getReserves',
      });
      
      console.log(`\n💰 Reserves:`);
      console.log(`Reserve0: ${reserve0}`);
      console.log(`Reserve1: ${reserve1}`);
    } catch (reserveError) {
      console.log(`\n⚠️  Could not get reserves: ${reserveError.message}`);
    }
    
    return {
      poolAddress,
      token0: { address: token0, name: token0Name, symbol: token0Symbol, decimals: token0Decimals },
      token1: { address: token1, name: token1Name, symbol: token1Symbol, decimals: token1Decimals }
    };
    
  } catch (error) {
    console.error('❌ Error checking pool tokens:', error);
    return false;
  }
}

// Pool address to check
const POOL_ADDRESS = '0x6418EEC70f50913ff0d756B48d32Ce7C02b47C47';

// Run check
checkPoolTokens(POOL_ADDRESS).then((result) => {
  if (result) {
    console.log('\n🎉 Pool token check completed!');
    console.log(`This is a ${result.token0.symbol}-${result.token1.symbol} pool`);
  } else {
    console.log('\n❌ Pool token check failed');
  }
  process.exit(0);
}).catch((error) => {
  console.error('Check failed:', error);
  process.exit(1);
}); 