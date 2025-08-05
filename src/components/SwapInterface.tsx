'use client';

import React, { useState, useEffect } from 'react';
import { useSwap } from '@/hooks/useSwap';

interface Token {
  symbol: string;
  name: string;
  icon: string;
  balance?: string;
}

const mockTokens: Token[] = [
  { symbol: 'ETH', name: 'Ethereum', icon: '🔵' },
  { symbol: 'USDC', name: 'USD Coin', icon: '💎' },
  { symbol: 'DKP', name: 'DKP Token', icon: '🟡' },
];

export default function SwapInterface() {
  const [sellToken, setSellToken] = useState<Token>(mockTokens[0]);
  const [buyToken, setBuyToken] = useState<Token>(mockTokens[1]);
  const [sellAmount, setSellAmount] = useState('');
  const [buyAmount, setBuyAmount] = useState('');
  const [showSellTokenList, setShowSellTokenList] = useState(false);
  const [showBuyTokenList, setShowBuyTokenList] = useState(false);
  const [tokenPrices, setTokenPrices] = useState<{ [key: string]: number }>({});
  const [isCalculating, setIsCalculating] = useState(false);

  const { executeSwap, isLoading: isSwapLoading, error: swapError, isSuccess } = useSwap();

  // 실제 토큰 가격 가져오기
  const fetchTokenPrices = async () => {
    try {
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum,usd-coin&vs_currencies=usd');
      if (response.ok) {
        const data = await response.json();
        const prices = {
          'ETH': data.ethereum?.usd || 3500,
          'USDC': data['usd-coin']?.usd || 1,
          'DKP': 0.1, // DKP는 아직 CoinGecko에 없으므로 기본값
        };
        setTokenPrices(prices);
      }
    } catch (error) {
      console.error('Error fetching token prices:', error);
      // 폴백 가격 설정
      setTokenPrices({
        'ETH': 3500,
        'USDC': 1,
        'DKP': 0.1,
      });
    }
  };

  // 컴포넌트 마운트 시 가격 가져오기
  useEffect(() => {
    fetchTokenPrices();
  }, []);

  // sellAmount가 변경될 때 자동으로 스왑 시뮬레이션 실행
  useEffect(() => {
    if (sellAmount && sellToken && buyToken) {
      simulateSwap(sellAmount, sellToken.symbol, buyToken.symbol);
    } else {
      setBuyAmount('');
    }
  }, [sellAmount, sellToken, buyToken]);

  // 스왑 시뮬레이션 함수
  const simulateSwap = async (amountIn: string, tokenInSymbol: string, tokenOutSymbol: string) => {
    if (!amountIn || parseFloat(amountIn) <= 0) {
      setBuyAmount('');
      return;
    }

    setIsCalculating(true);
    try {
      // 실제 토큰 주소 매핑
      const tokenAddresses: { [key: string]: string } = {
        'ETH': '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9', // WETH
        'USDC': '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238', // Sepolia USDC
        'DKP': '0xf680bddc26f8730E55AD26515404156E85b9E9d9', // DKP Token
      };

      const tokenInAddress = tokenAddresses[tokenInSymbol];
      const tokenOutAddress = tokenAddresses[tokenOutSymbol];

      if (!tokenInAddress || !tokenOutAddress) {
        console.error('Token address not found');
        return;
      }

      // Uniswap V2 Router에서 getAmountsOut 호출
      const routerAddress = '0xC532a74256D3Db42D0Bf7a0400fEFDbad7694008'; // Sepolia Router
      const amountInWei = (parseFloat(amountIn) * Math.pow(10, tokenInSymbol === 'USDC' ? 6 : 18)).toString();

      // 실제 온체인 시뮬레이션
      const { sepolia } = await import('viem/chains');
      const { createPublicClient, http, parseAbi } = await import('viem');

      const client = createPublicClient({
        chain: sepolia,
        transport: http(),
      });

      const ROUTER_ABI = parseAbi([
        'function getAmountsOut(uint amountIn, address[] memory path) view returns (uint[] memory amounts)',
      ]);

      try {
        const amounts = await client.readContract({
          address: routerAddress as `0x${string}`,
          abi: ROUTER_ABI,
          functionName: 'getAmountsOut',
          args: [BigInt(amountInWei), [tokenInAddress as `0x${string}`, tokenOutAddress as `0x${string}`]],
        });

        const amountOut = amounts[1];
        const decimals = tokenOutSymbol === 'USDC' ? 6 : 18;
        const calculatedAmount = Number(amountOut) / Math.pow(10, decimals);
        
        setBuyAmount(calculatedAmount.toFixed(6));
      } catch (error) {
        console.error('Error simulating swap:', error);
        // 폴백: 가격 기반 계산
        const priceIn = tokenPrices[tokenInSymbol] || 1;
        const priceOut = tokenPrices[tokenOutSymbol] || 1;
        const calculatedAmount = (parseFloat(amountIn) * priceIn) / priceOut;
        setBuyAmount(calculatedAmount.toFixed(6));
      }
    } catch (error) {
      console.error('Error in swap simulation:', error);
      // 폴백: 가격 기반 계산
      const priceIn = tokenPrices[tokenInSymbol] || 1;
      const priceOut = tokenPrices[tokenOutSymbol] || 1;
      const calculatedAmount = (parseFloat(amountIn) * priceIn) / priceOut;
      setBuyAmount(calculatedAmount.toFixed(6));
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSwap = async () => {
    console.log('🔄 Swap button clicked!');
    console.log('Sell amount:', sellAmount);
    console.log('Buy amount:', buyAmount);
    console.log('Sell token:', sellToken.symbol);
    console.log('Buy token:', buyToken.symbol);
    
    if (!sellAmount || !buyAmount) {
      console.log('❌ Missing sell or buy amount');
      return;
    }

    // 실제 토큰 주소 매핑 (Sepolia 테스트넷)
    const tokenAddresses: { [key: string]: string } = {
      'ETH': '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9', // WETH
      'USDC': '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238', // Sepolia USDC
      'DKP': '0xf680bddc26f8730E55AD26515404156E85b9E9d9', // DKP Token
    };

    const tokenIn = tokenAddresses[sellToken.symbol];
    const tokenOut = tokenAddresses[buyToken.symbol];

    console.log('Token addresses:', { tokenIn, tokenOut });

    if (!tokenIn || !tokenOut) {
      console.error('Token address not found');
      return;
    }

    console.log('✅ Calling executeSwap...');
    
    // 슬리피지 허용치 설정 (95% - 5% 슬리피지 허용)
    const slippageTolerance = 0.95; // 95%
    const amountOutMin = (parseFloat(buyAmount) * slippageTolerance).toString();
    
    console.log('Slippage tolerance:', slippageTolerance);
    console.log('Original buy amount:', buyAmount);
    console.log('Minimum output amount:', amountOutMin);
    
    // 스왑 실행
    await executeSwap({
      tokenIn,
      tokenOut,
      amountIn: sellAmount,
      amountOutMin: amountOutMin,
      deadline: 300, // 5분
    });
  };

  const handleReverseTokens = () => {
    setSellToken(buyToken);
    setBuyToken(sellToken);
    setSellAmount(buyAmount);
    // buyAmount는 useEffect에서 자동으로 계산됨
  };

  return (
    <div className="bg-black/20 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
      <h2 className="text-xl font-bold text-white mb-6">Swap</h2>
      
      {/* 실시간 가격 정보 */}
      <div className="mb-4 p-3 bg-white/5 rounded-lg">
        <div className="text-sm text-white/60 mb-2">실시간 가격</div>
        <div className="flex space-x-4 text-xs">
          <div className="flex items-center space-x-1">
            <span>🔵</span>
            <span>ETH: ${tokenPrices['ETH']?.toFixed(2) || 'Loading...'}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span>💎</span>
            <span>USDC: ${tokenPrices['USDC']?.toFixed(2) || 'Loading...'}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span>🟡</span>
            <span>DKP: ${tokenPrices['DKP']?.toFixed(2) || '0.10'}</span>
          </div>
        </div>
      </div>
      
      {/* Sell Section */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-white/80 mb-2">Sell</label>
        <div className="relative">
          <input
            type="number"
            value={sellAmount}
            onChange={(e) => setSellAmount(e.target.value)}
            placeholder="0.0"
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
            <button
              onClick={() => setShowSellTokenList(!showSellTokenList)}
              className="flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-lg text-white hover:bg-white/20 transition-colors"
            >
              <span>{sellToken.icon}</span>
              <span>{sellToken.symbol}</span>
              <span>▼</span>
            </button>
          </div>
        </div>
        {sellAmount && (
          <p className="text-sm text-white/60 mt-1">≈ ${(parseFloat(sellAmount) * (tokenPrices[sellToken.symbol] || 1)).toFixed(2)}</p>
        )}
      </div>

      {/* Token List for Sell */}
      {showSellTokenList && (
        <div 
          className="absolute z-20 bg-gray-900 border border-white/20 rounded-lg p-2 mb-4 w-full max-w-xs"
          onMouseLeave={() => setShowSellTokenList(false)}
        >
          {mockTokens.map((token) => (
            <button
              key={token.symbol}
              onClick={() => {
                setSellToken(token);
                setShowSellTokenList(false);
              }}
              className="flex items-center space-x-3 w-full p-2 hover:bg-white/10 rounded text-white text-left"
            >
              <span>{token.icon}</span>
              <span>{token.symbol}</span>
              <span className="text-white/60">{token.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Swap Direction Button */}
      <div className="flex justify-center my-4">
        <button
          onClick={handleReverseTokens}
          className="bg-gray-800 p-2 rounded-full hover:bg-gray-700 transition-colors"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </button>
      </div>

             {/* Buy Section */}
       <div className="mb-6">
         <label className="block text-sm font-medium text-white/80 mb-2">Buy</label>
         <div className="relative">
           <input
             type="number"
             value={isCalculating ? 'Calculating...' : buyAmount}
             readOnly
             placeholder="0.0"
             className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent cursor-not-allowed"
           />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
            <button
              onClick={() => setShowBuyTokenList(!showBuyTokenList)}
              className="flex items-center space-x-2 bg-pink-500 px-3 py-1 rounded-lg text-white hover:bg-pink-600 transition-colors"
            >
              <span>{buyToken.icon}</span>
              <span>{buyToken.symbol}</span>
              <span>▼</span>
            </button>
          </div>
        </div>
                 {buyAmount && !isCalculating && (
           <p className="text-sm text-white/60 mt-1">≈ ${(parseFloat(buyAmount) * (tokenPrices[buyToken.symbol] || 1)).toFixed(2)}</p>
         )}
      </div>

      {/* Token List for Buy */}
      {showBuyTokenList && (
        <div 
          className="absolute z-20 bg-gray-900 border border-white/20 rounded-lg p-2 mb-4 w-full max-w-xs"
          onMouseLeave={() => setShowBuyTokenList(false)}
        >
          {mockTokens.map((token) => (
            <button
              key={token.symbol}
              onClick={() => {
                setBuyToken(token);
                setShowBuyTokenList(false);
              }}
              className="flex items-center space-x-3 w-full p-2 hover:bg-white/10 rounded text-white text-left"
            >
              <span>{token.icon}</span>
              <span>{token.symbol}</span>
              <span className="text-white/60">{token.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Error Message */}
      {swapError && (
        <div className="text-red-400 text-sm text-center mb-4">{swapError}</div>
      )}

      {/* Success Message */}
      {isSuccess && (
        <div className="text-green-400 text-sm text-center mb-4">
          Swap completed successfully!
        </div>
      )}

             {/* Swap Button */}
               <button
          onClick={handleSwap}
          disabled={!sellAmount || !buyAmount || isSwapLoading || isCalculating || buyAmount === 'Calculating...'}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSwapLoading ? 'Swapping...' : isCalculating ? 'Calculating...' : 'Swap'}
        </button>
    </div>
  );
} 