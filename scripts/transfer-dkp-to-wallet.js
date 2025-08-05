const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Transferring DKP tokens to wallet...");
  console.log("=====================================");

  const [deployer] = await ethers.getSigners();
  console.log("Transferring from account:", deployer.address);

  const DKP_TOKEN_ADDRESS = "0xf680bddc26f8730E55AD26515404156E85b9E9d9";

  // DKP 토큰 컨트랙트 인스턴스 생성
  const dkpToken = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", DKP_TOKEN_ADDRESS);

  try {
    // 현재 DKP 잔액 확인
    const currentBalance = await dkpToken.balanceOf(deployer.address);
    console.log("💰 Current DKP Balance:", ethers.formatEther(currentBalance), "DKP");

    // DKP 토큰의 총 공급량 확인
    const totalSupply = await dkpToken.totalSupply();
    console.log("💰 Total DKP Supply:", ethers.formatEther(totalSupply), "DKP");

    // 만약 잔액이 0이면, 토큰을 전송
    if (currentBalance === 0n) {
      console.log("📤 Transferring DKP tokens to wallet...");
      
      // 총 공급량의 50%를 지갑으로 전송
      const transferAmount = totalSupply / 2n; // 50%
      
      const transferTx = await dkpToken.transfer(deployer.address, transferAmount);
      await transferTx.wait();
      
      console.log("✅ DKP tokens transferred successfully!");
      console.log("Amount transferred:", ethers.formatEther(transferAmount), "DKP");
      
      // 새로운 잔액 확인
      const newBalance = await dkpToken.balanceOf(deployer.address);
      console.log("💰 New DKP Balance:", ethers.formatEther(newBalance), "DKP");
    } else {
      console.log("✅ DKP balance is already sufficient");
    }

    console.log("=====================================");

  } catch (error) {
    console.error("❌ Error transferring DKP tokens:", error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 