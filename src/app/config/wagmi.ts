import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
          appName: 'Dark Pool DEX',
  projectId: 'YOUR_PROJECT_ID', // WalletConnect 프로젝트 ID (선택사항)
  chains: [sepolia], // Sepolia만 지원
  ssr: true,
  // Sepolia 테스트넷만 허용
  walletConnectParameters: {
    projectId: 'YOUR_PROJECT_ID',
    metadata: {
      name: 'DK POOL Universe',
      description: 'A Hybrid DEX on Sepolia Testnet',
      url: 'https://dk-pool-universe.vercel.app',
      icons: ['https://dk-pool-universe.vercel.app/icon.png']
    }
  }
}); 