# DK POOL Universe - A Hybrid DEX

A modern decentralized exchange (DEX) built with Next.js, Rainbow Kit, and Tailwind CSS. This project features a password-protected landing page and a comprehensive trading interface for the Ethereum Sepolia testnet.

## Features

- 🔐 **Password Protection**: Secure access with password authentication
- 🌌 **Space-themed UI**: Beautiful dark theme with cosmic design elements
- 💼 **Wallet Integration**: Rainbow Kit for seamless wallet connections
- 🔄 **Token Swapping**: Intuitive swap interface with token selection
- 📊 **Pool Information**: Detailed pool statistics and metrics
- 📈 **Transaction History**: Real-time transaction tracking
- 🌐 **Sepolia Testnet**: Built for Ethereum Sepolia testnet

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Wallet**: Rainbow Kit + Wagmi
- **Blockchain**: Ethereum Sepolia Testnet
- **State Management**: React Query

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- MetaMask or any Web3 wallet

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dex-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Access

- **Password**: `2f4`
- **Network**: Ethereum Sepolia Testnet

## Project Structure

```
src/
├── app/
│   ├── config/
│   │   └── wagmi.ts          # Wagmi configuration
│   ├── dashboard/
│   │   └── page.tsx          # Main dashboard
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Password page
│   └── providers.tsx         # Rainbow Kit providers
├── components/
│   ├── PoolList.tsx          # Pool information table
│   ├── SwapInterface.tsx     # Token swap interface
│   └── TransactionHistory.tsx # Transaction history table
```

## Usage

1. **Access the Application**: Visit the homepage and enter the password `2f4`
2. **Connect Wallet**: Click "Connect Wallet" and select your preferred wallet
3. **Select Network**: Ensure your wallet is connected to Ethereum Sepolia testnet
4. **Start Trading**: 
   - Choose tokens to swap in the left panel
   - View pool information in the "Pools" tab
   - Monitor transactions in the "Transactions" tab

## Deployment Guide

### Prerequisites
- Node.js 18+ installed
- Sepolia testnet ETH for gas fees
- Private key for deployment

### Environment Setup
1. Copy `env.example` to `.env.local`
2. Fill in your private key and other required values:
   ```bash
   PRIVATE_KEY=0x1234567890abcdef...
   NEXT_PUBLIC_SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
   ```

### Deploying Pools

#### 1. Find Existing ETH-USDC Pool
```bash
npm run find-eth-usdc-pool
```

#### 2. Deploy DKP Token
```bash
npm run deploy-dkp-token
```
After deployment, copy the contract address to `.env.local`:
```bash
DKP_TOKEN_ADDRESS=0x1234567890abcdef...
```

#### 3. Create DKP-USDC Pool
```bash
npm run create-dkp-usdc-pool
```

### Security Notes
- **NEVER commit your private key to git**
- `.env.local` is automatically ignored by git
- Keep your private key secure and never share it

## Features in Detail

### Swap Interface
- Select tokens from dropdown menus
- Input amounts for buying and selling
- Real-time USD value calculations
- Token reversal functionality

### Pool Information
- Pool pairs with token icons
- Protocol versions (v2, v3, v4)
- Fee tiers and TVL data
- APR and volume statistics

### Transaction History
- Recent swap transactions
- Token amounts and USD values
- Wallet addresses
- Transaction timestamps

## Configuration

### WalletConnect Project ID (Optional)
To enable WalletConnect, update the `projectId` in `src/app/config/wagmi.ts`:

```typescript
export const config = getDefaultConfig({
  appName: 'VELO DEX',
  projectId: 'YOUR_PROJECT_ID', // Get from https://cloud.walletconnect.com/
  chains: [sepolia],
  ssr: true,
});
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Customization

- **Colors**: Modify Tailwind classes in components
- **Tokens**: Update `mockTokens` array in `SwapInterface.tsx`
- **Pools**: Modify `mockPools` array in `PoolList.tsx`
- **Transactions**: Update `mockTransactions` array in `TransactionHistory.tsx`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.
