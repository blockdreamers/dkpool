const hre = require("hardhat");

async function main() {
  console.log('🚀 Deploying DKP Token Contract with Hardhat...');
  console.log('=====================================');
  console.log('Token Name: DKP Token');
  console.log('Token Symbol: DKP');
  console.log('Total Supply: 1,000,000,000 DKP');
  console.log('Decimals: 18');
  console.log('=====================================');

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deploying contracts with account: ${deployer.address}`);

  // Deploy DKP Token
  const DKPToken = await hre.ethers.getContractFactory("DKPToken");
  const dkpToken = await DKPToken.deploy();
  await dkpToken.waitForDeployment();

  const contractAddress = await dkpToken.getAddress();
  console.log('✅ DKP Token deployed successfully!');
  console.log('=====================================');
  console.log(`Contract Address: ${contractAddress}`);
  console.log('=====================================');

  // Verify the deployment
  const name = await dkpToken.name();
  const symbol = await dkpToken.symbol();
  const totalSupply = await dkpToken.totalSupply();
  const balance = await dkpToken.balanceOf(deployer.address);

  console.log('🔍 Contract Verification:');
  console.log(`Name: ${name}`);
  console.log(`Symbol: ${symbol}`);
  console.log(`Total Supply: ${hre.ethers.formatEther(totalSupply)} DKP`);
  console.log(`Deployer Balance: ${hre.ethers.formatEther(balance)} DKP`);
  console.log('=====================================');

  console.log('\n🎉 DKP Token deployment completed!');
  console.log('Save this contract address for pool creation:');
  console.log(`DKP_TOKEN_ADDRESS=${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error deploying DKP token:', error);
    process.exit(1);
  }); 