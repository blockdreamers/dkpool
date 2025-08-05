const { createPublicClient, http, parseAbi } = require('viem');
const { sepolia } = require('viem/chains');

// Uniswap V2 Factory ABI
const FACTORY_ABI = parseAbi([
  'function allPairsLength() view returns (uint256)',
  'function allPairs(uint256) view returns (address)',
]);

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
const UNISWAP_V2_FACTORY = '0x7E0987E5b3a30e3f2828572Bb659A548460a3003';
const WETH_ADDRESS = '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9'; // Sepolia WETH
const USDC_ADDRESS = '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238'; // Sepolia USDC

const client = createPublicClient({
  chain: sepolia,
  transport: http(),
});

async function findEthUsdcPool() {
  try {
    console.log('🔍 Searching for ETH-USDC pool on Sepolia...');
    
    // Get total number of pairs
    const allPairsLength = await client.readContract({
      address: UNISWAP_V2_FACTORY,
      abi: FACTORY_ABI,
      functionName: 'allPairsLength',
    });
    
    console.log(`📊 Total pairs: ${allPairsLength}`);
    
    // Search through recent pairs (last 500)
    const searchLimit = Math.min(Number(allPairsLength), 500);
    console.log(`🔎 Searching through last ${searchLimit} pairs...`);
    
    for (let i = Number(allPairsLength) - 1; i >= Math.max(0, Number(allPairsLength) - searchLimit); i--) {
      try {
        // Get pair address
        const pairAddress = await client.readContract({
          address: UNISWAP_V2_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'allPairs',
          args: [BigInt(i)],
        });
        
        // Get token addresses
        const [token0, token1] = await Promise.all([
          client.readContract({
            address: pairAddress,
            abi: PAIR_ABI,
            functionName: 'token0',
          }),
          client.readContract({
            address: pairAddress,
            abi: PAIR_ABI,
            functionName: 'token1',
          }),
        ]);
        
        // Check if this is ETH-USDC or USDC-ETH pair
        if ((token0.toLowerCase() === WETH_ADDRESS.toLowerCase() && token1.toLowerCase() === USDC_ADDRESS.toLowerCase()) ||
            (token0.toLowerCase() === USDC_ADDRESS.toLowerCase() && token1.toLowerCase() === WETH_ADDRESS.toLowerCase())) {
          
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
            address: pairAddress,
            abi: PAIR_ABI,
            functionName: 'getReserves',
          });
          
          console.log('\n🎉 Found ETH-USDC Pool!');
          console.log('=====================================');
          console.log(`Pair Address: ${pairAddress}`);
          console.log(`Token0: ${token0Symbol} (${token0})`);
          console.log(`Token1: ${token1Symbol} (${token1})`);
          console.log(`Reserve0: ${reserve0}`);
          console.log(`Reserve1: ${reserve1}`);
          console.log(`Pair Index: ${i}`);
          console.log('=====================================');
          
          return {
            pairAddress,
            token0,
            token1,
            token0Symbol,
            token1Symbol,
            reserve0: reserve0.toString(),
            reserve1: reserve1.toString(),
            pairIndex: i
          };
        }
      } catch (error) {
        // Skip pairs that might be invalid
        continue;
      }
    }
    
    console.log('❌ ETH-USDC pool not found in recent pairs');
    return null;
    
  } catch (error) {
    console.error('Error finding ETH-USDC pool:', error);
    return null;
  }
}

// Run the search
findEthUsdcPool().then((result) => {
  if (result) {
    console.log('\n✅ ETH-USDC pool found successfully!');
    console.log('You can use this pool address in your application.');
  } else {
    console.log('\n❌ No ETH-USDC pool found');
  }
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
}); 