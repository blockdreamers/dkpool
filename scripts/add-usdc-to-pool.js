const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Adding USDC liquidity to DKP-USDC pool...");
  console.log("=====================================");

  const [deployer] = await ethers.getSigners();
  console.log("Adding liquidity with account:", deployer.address);

  // 컨트랙트 주소들
  const DKP_TOKEN_ADDRESS = "0xf680bddc26f8730E55AD26515404156E85b9E9d9";
  const USDC_ADDRESS = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";
  const ROUTER_ADDRESS = "0xC532a74256D3Db42D0Bf7a0400fEFDbad7694008";
  const PAIR_ADDRESS = "0xda2FF0aE93E71fbA6887AC9A29D6b9939CdeC4DA";

  console.log("📋 Pool Configuration:");
  console.log("DKP Token:", DKP_TOKEN_ADDRESS);
  console.log("USDC Token:", USDC_ADDRESS);
  console.log("Router:", ROUTER_ADDRESS);
  console.log("Pair:", PAIR_ADDRESS);
  console.log("=====================================");

  // 컨트랙트 인스턴스 생성
  const dkpToken = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", DKP_TOKEN_ADDRESS);
  const usdcToken = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", USDC_ADDRESS);
  
  // Router ABI (필요한 함수만 포함)
  const ROUTER_ABI = [
    "function addLiquidity(address tokenA, address tokenB, uint amountADesired, uint amountBDesired, uint amountAMin, uint amountBMin, address to, uint deadline) external returns (uint amountA, uint amountB, uint liquidity)"
  ];
  
  const router = await ethers.getContractAt(ROUTER_ABI, ROUTER_ADDRESS);

  // 추가할 유동성 양 (기존 풀 비율에 맞춰서)
  const dkpAmount = ethers.parseEther("1000000000"); // 10억 DKP (기존과 동일)
  const usdcAmount = ethers.parseUnits("50", 6); // 50 USDC

  console.log("💰 Adding liquidity amounts:");
  console.log("DKP Amount:", ethers.formatEther(dkpAmount), "DKP");
  console.log("USDC Amount:", ethers.formatUnits(usdcAmount, 6), "USDC");
  console.log("=====================================");

  try {
    // DKP 토큰 승인
    console.log("🔐 Approving DKP tokens for router...");
    const dkpApproveTx = await dkpToken.approve(ROUTER_ADDRESS, dkpAmount);
    await dkpApproveTx.wait();
    console.log("✅ DKP tokens approved");

    // USDC 토큰 승인
    console.log("🔐 Approving USDC tokens for router...");
    const usdcApproveTx = await usdcToken.approve(ROUTER_ADDRESS, usdcAmount);
    await usdcApproveTx.wait();
    console.log("✅ USDC tokens approved");

    // 유동성 추가
    console.log("💰 Adding liquidity...");
    const addLiquidityTx = await router.addLiquidity(
      DKP_TOKEN_ADDRESS,
      USDC_ADDRESS,
      dkpAmount,
      usdcAmount,
      0, // slippage tolerance for DKP
      0, // slippage tolerance for USDC
      deployer.address,
      Math.floor(Date.now() / 1000) + 300 // 5분 후 만료
    );
    await addLiquidityTx.wait();
    console.log("✅ Liquidity added successfully!");

    console.log("🎉 USDC liquidity added successfully!");
    console.log("=====================================");
    console.log("Pool Address:", PAIR_ADDRESS);
    console.log("DKP Amount:", ethers.formatEther(dkpAmount), "DKP");
    console.log("USDC Amount:", ethers.formatUnits(usdcAmount, 6), "USDC");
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