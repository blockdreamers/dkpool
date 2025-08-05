const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Adding more liquidity to DKP-USDC pool...");
  console.log("=====================================");

  const [deployer] = await ethers.getSigners();
  console.log("Adding liquidity with account:", deployer.address);

  // 컨트랙트 주소들
  const DKP_TOKEN_ADDRESS = "0xf680bddc26f8730E55AD26515404156E85b9E9d9";
  const USDC_ADDRESS = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";
  const WETH_ADDRESS = "0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9";
  const FACTORY_ADDRESS = "0x7E0987E5b3a30e3f2828572Bb659A548460a3003";
  const ROUTER_ADDRESS = "0xC532a74256D3Db42D0Bf7a0400fEFDbad7694008";
  const PAIR_ADDRESS = "0xda2FF0aE93E71fbA6887AC9A29D6b9939CdeC4DA";

  console.log("📋 Pool Configuration:");
  console.log("DKP Token:", DKP_TOKEN_ADDRESS);
  console.log("USDC Token:", USDC_ADDRESS);
  console.log("WETH Token:", WETH_ADDRESS);
  console.log("Factory:", FACTORY_ADDRESS);
  console.log("Router:", ROUTER_ADDRESS);
  console.log("Pair:", PAIR_ADDRESS);
  console.log("=====================================");

  // 컨트랙트 인스턴스 생성
  const dkpToken = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", DKP_TOKEN_ADDRESS);
  const usdcToken = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", USDC_ADDRESS);
  
  // Router ABI (필요한 함수만 포함)
  const ROUTER_ABI = [
    "function addLiquidity(address tokenA, address tokenB, uint amountADesired, uint amountBDesired, uint amountAMin, uint amountBMin, address to, uint deadline) external returns (uint amountA, uint amountB, uint liquidity)",
    "function addLiquidityETH(address token, uint amountTokenDesired, uint amountTokenMin, uint amountETHMin, address to, uint deadline) external payable returns (uint amountToken, uint amountETH, uint liquidity)"
  ];
  
  const router = await ethers.getContractAt(ROUTER_ABI, ROUTER_ADDRESS);

  // 추가할 유동성 양
  const additionalDkpAmount = ethers.parseEther("1000000000"); // 10억 DKP
  const additionalUsdcAmount = ethers.parseUnits("1000", 6); // 1000 USDC

  console.log("💰 Adding liquidity amounts:");
  console.log("DKP Amount:", ethers.formatEther(additionalDkpAmount), "DKP");
  console.log("USDC Amount:", ethers.formatUnits(additionalUsdcAmount, 6), "USDC");
  console.log("=====================================");

  try {
    // DKP 토큰 승인
    console.log("🔐 Approving DKP tokens for router...");
    const dkpApproveTx = await dkpToken.approve(ROUTER_ADDRESS, additionalDkpAmount);
    await dkpApproveTx.wait();
    console.log("✅ DKP tokens approved");

    // USDC 토큰 승인
    console.log("🔐 Approving USDC tokens for router...");
    const usdcApproveTx = await usdcToken.approve(ROUTER_ADDRESS, additionalUsdcAmount);
    await usdcApproveTx.wait();
    console.log("✅ USDC tokens approved");

    // 유동성 추가
    console.log("💰 Adding liquidity...");
    const addLiquidityTx = await router.addLiquidity(
      DKP_TOKEN_ADDRESS,
      USDC_ADDRESS,
      additionalDkpAmount,
      additionalUsdcAmount,
      0, // slippage tolerance
      0, // slippage tolerance
      deployer.address,
      Math.floor(Date.now() / 1000) + 300 // 5분 후 만료
    );
    await addLiquidityTx.wait();
    console.log("✅ Liquidity added successfully!");

    console.log("🎉 Additional liquidity added successfully!");
    console.log("=====================================");
    console.log("Pool Address:", PAIR_ADDRESS);
    console.log("Additional DKP Amount:", ethers.formatEther(additionalDkpAmount), "DKP");
    console.log("Additional USDC Amount:", ethers.formatUnits(additionalUsdcAmount, 6), "USDC");
    console.log("=====================================");

  } catch (error) {
    console.error("❌ Error adding liquidity:", error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 