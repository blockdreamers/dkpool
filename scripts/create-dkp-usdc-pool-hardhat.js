const hre = require("hardhat");

async function main() {
  console.log('🚀 Creating DKP-USDC Pool with Hardhat...');
  console.log('=====================================');

  // Check if DKP token address is set
  if (!process.env.DKP_TOKEN_ADDRESS) {
    console.error('❌ Please set DKP_TOKEN_ADDRESS in .env.local file');
    process.exit(1);
  }

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Creating pool with account: ${deployer.address}`);

  // Sepolia addresses
  const UNISWAP_V2_FACTORY = "0x7E0987E5b3a30e3f2828572Bb659A548460a3003";
  const UNISWAP_V2_ROUTER = "0xC532a74256D3Db42D0Bf7a0400fEFDbad7694008";
  const USDC_ADDRESS = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";
  const WETH_ADDRESS = "0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9";
  const DKP_TOKEN_ADDRESS = process.env.DKP_TOKEN_ADDRESS;

  console.log('📋 Pool Configuration:');
  console.log(`DKP Token: ${DKP_TOKEN_ADDRESS}`);
  console.log(`USDC Token: ${USDC_ADDRESS}`);
  console.log(`WETH Token: ${WETH_ADDRESS}`);
  console.log(`Factory: ${UNISWAP_V2_FACTORY}`);
  console.log(`Router: ${UNISWAP_V2_ROUTER}`);
  console.log('=====================================');

  // Get contract instances
  const factory = await hre.ethers.getContractAt("IUniswapV2Factory", UNISWAP_V2_FACTORY);
  const router = await hre.ethers.getContractAt("IUniswapV2Router02", UNISWAP_V2_ROUTER);
  const dkpToken = await hre.ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", DKP_TOKEN_ADDRESS);
  const usdcToken = await hre.ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", USDC_ADDRESS);

  try {
    // Step 1: Create the pair
    console.log('📝 Creating DKP-USDC pair...');
    const createPairTx = await factory.createPair(DKP_TOKEN_ADDRESS, USDC_ADDRESS);
    await createPairTx.wait();
    console.log('✅ Pair created successfully!');

    // Step 2: Get the pair address
    const pairAddress = await factory.getPair(DKP_TOKEN_ADDRESS, USDC_ADDRESS);
    console.log(`📍 Pair Address: ${pairAddress}`);

    // Step 3: Approve tokens for router
    console.log('🔐 Approving tokens for router...');
    const dkpAmount = hre.ethers.parseEther("1000000000"); // 1 billion DKP
    const ethAmount = hre.ethers.parseEther("0.1"); // 0.1 ETH

    const approveDkpTx = await dkpToken.approve(UNISWAP_V2_ROUTER, dkpAmount);
    await approveDkpTx.wait();
    console.log('✅ DKP tokens approved');

    // Step 4: Add liquidity
    console.log('💰 Adding liquidity...');
    const addLiquidityTx = await router.addLiquidityETH(
      DKP_TOKEN_ADDRESS,
      dkpAmount,
      dkpAmount, // min DKP
      0, // min ETH
      deployer.address,
      Math.floor(Date.now() / 1000) + 60 * 20, // 20 minutes deadline
      { value: ethAmount }
    );
    await addLiquidityTx.wait();
    console.log('✅ Liquidity added successfully!');

    console.log('🎉 DKP-USDC Pool created successfully!');
    console.log('=====================================');
    console.log(`Pool Address: ${pairAddress}`);
    console.log(`DKP Amount: 1,000,000,000 DKP`);
    console.log(`ETH Amount: 0.1 ETH`);
    console.log('=====================================');

    // Add to user pools configuration
    console.log('\n📝 Add this pool address to your configuration:');
    console.log(`Pool Address: ${pairAddress}`);
    console.log('Add this to src/config/pools.ts USER_CREATED_POOLS array');

  } catch (error) {
    console.error('❌ Error creating pool:', error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Pool creation failed:', error);
    process.exit(1);
  }); 