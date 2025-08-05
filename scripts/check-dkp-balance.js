const { ethers } = require("hardhat");

async function main() {
  console.log("🔍 Checking DKP token balance...");
  console.log("=====================================");

  const [deployer] = await ethers.getSigners();
  console.log("Checking balance for account:", deployer.address);

  const DKP_TOKEN_ADDRESS = "0xf680bddc26f8730E55AD26515404156E85b9E9d9";

  // DKP 토큰 컨트랙트 인스턴스 생성
  const dkpToken = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", DKP_TOKEN_ADDRESS);

  try {
    // DKP 잔액 확인
    const balance = await dkpToken.balanceOf(deployer.address);
    console.log("💰 DKP Balance:", ethers.formatEther(balance), "DKP");

    // ETH 잔액도 확인
    const ethBalance = await ethers.provider.getBalance(deployer.address);
    console.log("💰 ETH Balance:", ethers.formatEther(ethBalance), "ETH");

    console.log("=====================================");

    // 유동성 추가 가능 여부 확인
    const requiredDkp = ethers.parseEther("100000000"); // 1억 DKP
    const requiredEth = ethers.parseEther("0.01"); // 0.01 ETH

    if (balance >= requiredDkp) {
      console.log("✅ DKP balance is sufficient for liquidity addition");
    } else {
      console.log("❌ DKP balance is insufficient for liquidity addition");
      console.log("Required:", ethers.formatEther(requiredDkp), "DKP");
      console.log("Available:", ethers.formatEther(balance), "DKP");
    }

    if (ethBalance >= requiredEth) {
      console.log("✅ ETH balance is sufficient for liquidity addition");
    } else {
      console.log("❌ ETH balance is insufficient for liquidity addition");
      console.log("Required:", ethers.formatEther(requiredEth), "ETH");
      console.log("Available:", ethers.formatEther(ethBalance), "ETH");
    }

  } catch (error) {
    console.error("❌ Error checking balance:", error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 