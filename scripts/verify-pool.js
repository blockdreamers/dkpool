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

// Sepolia addresses
const WETH_ADDRESS = '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9'; // Sepolia WETH
const USDC_ADDRESS = '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238'; // Sepolia USDC

const client = createPublicClient({
  chain: sepolia,
  transport: http(),
});

async function verifyPool(poolAddress) {
  try {
    console.log('🔍 Verifying pool address...');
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
    
    console.log(`Token0: ${token0}`);
    console.log(`Token1: ${token1}`);
    
    // Check if this is ETH-USDC or USDC-ETH pair
    const isEthUsdc = (token0.toLowerCase() === WETH_ADDRESS.toLowerCase() && token1.toLowerCase() === USDC_ADDRESS.toLowerCase()) ||
                     (token0.toLowerCase() === USDC_ADDRESS.toLowerCase() && token1.toLowerCase() === WETH_ADDRESS.toLowerCase());
    
    if (!isEthUsdc) {
      console.log('❌ This is not a USDC-ETH pool');
      console.log('Expected tokens: WETH and USDC');
      console.log(`Found tokens: ${token0} and ${token1}`);
      return false;
    }
    
    // Get token symbols
    const [token0Symbol, token1Symbol] = await Promise.all([
      client.readContract({
        address: token0,
        abi: ERC20_ABI,
        functionName: 'symbol',
      }),
      client.readContract({
        address: token1,
        abi: ERC20_ABI,
        functionName: 'symbol',
      }),
    ]);
    
    // Get reserves
    const [reserve0, reserve1] = await client.readContract({
      address: poolAddress,
      abi: PAIR_ABI,
      functionName: 'getReserves',
    });
    
    console.log('✅ This is a USDC-ETH pool!');
    console.log('=====================================');
    console.log(`Token0: ${token0Symbol} (${token0})`);
    console.log(`Token1: ${token1Symbol} (${token1})`);
    console.log(`Reserve0: ${reserve0}`);
    console.log(`Reserve1: ${reserve1}`);
    console.log('=====================================');
    
    return {
      poolAddress,
      token0,
      token1,
      token0Symbol,
      token1Symbol,
      reserve0: reserve0.toString(),
      reserve1: reserve1.toString(),
      isEthUsdc: true
    };
    
  } catch (error) {
    console.error('❌ Error verifying pool:', error);
    return false;
  }
}

// Pool address to verify
const POOL_ADDRESS = '0x6418EEC70f50913ff0d756B48d32Ce7C02b47C47';

// Run verification
verifyPool(POOL_ADDRESS).then((result) => {
  if (result) {
    console.log('\n🎉 Pool verification successful!');
    console.log('You can use this pool address in your application.');
    
    // Update the config file with this pool address
    console.log('\n📝 To use this pool, add it to your config:');
    console.log(`Pool Address: ${result.poolAddress}`);
  } else {
    console.log('\n❌ Pool verification failed');
  }
  process.exit(0);
}).catch((error) => {
  console.error('Verification failed:', error);
  process.exit(1);
}); 