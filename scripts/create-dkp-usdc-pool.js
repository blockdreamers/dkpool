require('dotenv').config({ path: '.env.local' });
const { createWalletClient, http, parseEther, parseAbi } = require('viem');
const { sepolia } = require('viem/chains');
const { privateKeyToAccount } = require('viem/accounts');

// Check if private key is set
if (!process.env.PRIVATE_KEY || process.env.PRIVATE_KEY === 'YOUR_PRIVATE_KEY_HERE') {
  console.error('❌ Please set your PRIVATE_KEY in .env.local file');
  console.error('Example: PRIVATE_KEY=0x1234567890abcdef...');
  process.exit(1);
}

// Check if DKP token address is provided
if (!process.env.DKP_TOKEN_ADDRESS) {
  console.error('❌ Please set DKP_TOKEN_ADDRESS in .env.local file');
  console.error('Run deploy-dkp-token.js first to get the token address');
  process.exit(1);
}

// Uniswap V2 Factory ABI
const FACTORY_ABI = parseAbi([
  'function createPair(address tokenA, address tokenB) returns (address pair)',
  'function getPair(address tokenA, address tokenB) view returns (address pair)',
  'function allPairsLength() view returns (uint256)',
]);

// Uniswap V2 Router ABI
const ROUTER_ABI = parseAbi([
  'function addLiquidity(address tokenA, address tokenB, uint amountADesired, uint amountBDesired, uint amountAMin, uint amountBMin, address to, uint deadline) returns (uint amountA, uint amountB, uint liquidity)',
  'function addLiquidityETH(address token, uint amountTokenDesired, uint amountTokenMin, uint amountETHMin, address to, uint deadline) payable returns (uint amountToken, uint amountETH, uint liquidity)',
]);

// ERC20 Token ABI
const ERC20_ABI = parseAbi([
  'function approve(address spender, uint256 amount) returns (bool)',
  'function balanceOf(address account) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
]);

// Sepolia addresses
const UNISWAP_V2_FACTORY = '0x7E0987E5b3a30e3f2828572Bb659A548460a3003';
const UNISWAP_V2_ROUTER = '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D';
const USDC_ADDRESS = '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238';
const WETH_ADDRESS = '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9';

// Create wallet client
const account = privateKeyToAccount(process.env.PRIVATE_KEY);
const client = createWalletClient({
  account,
  chain: sepolia,
  transport: http(),
});

async function createDkpUsdcPool() {
  try {
    console.log('🚀 Creating DKP-USDC Pool...');
    console.log('=====================================');
    console.log(`DKP Token: ${process.env.DKP_TOKEN_ADDRESS}`);
    console.log(`USDC Token: ${USDC_ADDRESS}`);
    console.log(`Initial DKP: 1,000,000,000 DKP`);
    console.log(`Initial ETH: 0.1 ETH`);
    console.log('=====================================');
    
    const dkpTokenAddress = process.env.DKP_TOKEN_ADDRESS;
    
    // Step 1: Check if pair already exists
    console.log('🔍 Checking if pair already exists...');
    const existingPair = await client.readContract({
      address: UNISWAP_V2_FACTORY,
      abi: FACTORY_ABI,
      functionName: 'getPair',
      args: [dkpTokenAddress, USDC_ADDRESS],
    });
    
    if (existingPair !== '0x0000000000000000000000000000000000000000') {
      console.log('⚠️  Pair already exists!');
      console.log(`Pair Address: ${existingPair}`);
      return { pairAddress: existingPair, isExisting: true };
    }
    
    // Step 2: Create the pair
    console.log('📝 Creating new pair...');
    const createPairHash = await client.writeContract({
      address: UNISWAP_V2_FACTORY,
      abi: FACTORY_ABI,
      functionName: 'createPair',
      args: [dkpTokenAddress, USDC_ADDRESS],
    });
    
    console.log(`📝 Create pair transaction hash: ${createPairHash}`);
    console.log('⏳ Waiting for pair creation confirmation...');
    
    const createPairReceipt = await client.waitForTransactionReceipt({ hash: createPairHash });
    
    // Get the new pair address
    const newPairAddress = await client.readContract({
      address: UNISWAP_V2_FACTORY,
      abi: FACTORY_ABI,
      functionName: 'getPair',
      args: [dkpTokenAddress, USDC_ADDRESS],
    });
    
    console.log('✅ Pair created successfully!');
    console.log(`Pair Address: ${newPairAddress}`);
    
    // Step 3: Approve tokens for router
    console.log('🔐 Approving DKP tokens for router...');
    const dkpBalance = await client.readContract({
      address: dkpTokenAddress,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [account.address],
    });
    
    console.log(`DKP Balance: ${dkpBalance}`);
    
    const approveDkpHash = await client.writeContract({
      address: dkpTokenAddress,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [UNISWAP_V2_ROUTER, dkpBalance],
    });
    
    console.log(`📝 Approve DKP transaction hash: ${approveDkpHash}`);
    await client.waitForTransactionReceipt({ hash: approveDkpHash });
    
    // Step 4: Add liquidity
    console.log('💧 Adding liquidity to the pool...');
    const dkpAmount = parseEther('1000000000'); // 1 billion DKP
    const ethAmount = parseEther('0.1'); // 0.1 ETH
    
    const addLiquidityHash = await client.writeContract({
      address: UNISWAP_V2_ROUTER,
      abi: ROUTER_ABI,
      functionName: 'addLiquidityETH',
      args: [
        dkpTokenAddress,    // token
        dkpAmount,          // amountTokenDesired
        dkpAmount,          // amountTokenMin
        ethAmount,          // amountETHMin
        account.address,    // to
        BigInt(Math.floor(Date.now() / 1000) + 300), // deadline (5 minutes)
      ],
      value: ethAmount,     // ETH amount
    });
    
    console.log(`📝 Add liquidity transaction hash: ${addLiquidityHash}`);
    console.log('⏳ Waiting for liquidity addition confirmation...');
    
    const addLiquidityReceipt = await client.waitForTransactionReceipt({ hash: addLiquidityHash });
    
    console.log('✅ Liquidity added successfully!');
    console.log('=====================================');
    console.log(`Pair Address: ${newPairAddress}`);
    console.log(`DKP Amount: 1,000,000,000 DKP`);
    console.log(`ETH Amount: 0.1 ETH`);
    console.log(`Gas Used: ${addLiquidityReceipt.gasUsed}`);
    console.log('=====================================');
    
    return {
      pairAddress: newPairAddress,
      transactionHash: addLiquidityHash,
      gasUsed: addLiquidityReceipt.gasUsed,
      isExisting: false
    };
    
  } catch (error) {
    console.error('❌ Error creating DKP-USDC pool:', error);
    throw error;
  }
}

// Run pool creation
createDkpUsdcPool().then((result) => {
  console.log('\n🎉 DKP-USDC Pool creation completed!');
  console.log('Save this pair address for your application.');
  process.exit(0);
}).catch((error) => {
  console.error('Pool creation failed:', error);
  process.exit(1);
}); 