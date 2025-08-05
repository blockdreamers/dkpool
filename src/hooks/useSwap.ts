'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi';
import { parseEther, parseUnits } from 'viem';
import { sepolia } from 'wagmi/chains';

 // Uniswap V2 Router ABI (올바른 버전)
 const ROUTER_ABI = [
   {
     "inputs": [
       {"type": "uint256"},
       {"type": "address[]"},
       {"type": "address"},
       {"type": "uint256"}
     ],
     "name": "swapExactETHForTokens",
     "outputs": [{"type": "uint256[]"}],
     "stateMutability": "payable",
     "type": "function"
   },
   {
     "inputs": [
       {"type": "uint256"},
       {"type": "uint256"},
       {"type": "address[]"},
       {"type": "address"},
       {"type": "uint256"}
     ],
     "name": "swapExactTokensForETH",
     "outputs": [{"type": "uint256[]"}],
     "stateMutability": "nonpayable",
     "type": "function"
   },
   {
     "inputs": [
       {"type": "uint256"},
       {"type": "uint256"},
       {"type": "address[]"},
       {"type": "address"},
       {"type": "uint256"}
     ],
     "name": "swapExactTokensForTokens",
     "outputs": [{"type": "uint256[]"}],
     "stateMutability": "nonpayable",
     "type": "function"
   }
 ] as const;

// ERC20 ABI (승인용)
const ERC20_ABI = [
  {
    "inputs": [
      {"type": "address"},
      {"type": "uint256"}
    ],
    "name": "approve",
    "outputs": [{"type": "bool"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"type": "address"},
      {"type": "address"}
    ],
    "name": "allowance",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// Sepolia의 실제 Uniswap V2 Router 주소
const UNISWAP_V2_ROUTER = '0xC532a74256D3Db42D0Bf7a0400fEFDbad7694008';

// WETH 주소 (Sepolia)
const WETH_ADDRESS = '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9';

// USDC 주소 (Sepolia)
const USDC_ADDRESS = '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238';

// DKP 주소 (Sepolia)
const DKP_ADDRESS = '0xf680bddc26f8730E55AD26515404156E85b9E9d9';

export interface SwapParams {
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOutMin: string;
  deadline: number;
}

export function useSwap() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { address } = useAccount();

  const { writeContract, data: hash, error: writeError, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const executeSwap = async (params: SwapParams) => {
    console.log('🚀 Starting swap execution with params:', params);
    
    if (!address) {
      setError('Please connect your wallet');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const { tokenIn, tokenOut, amountIn, amountOutMin, deadline } = params;
      const path = [tokenIn as `0x${string}`, tokenOut as `0x${string}`];
      const deadlineTimestamp = BigInt(Math.floor(Date.now() / 1000) + deadline);

      // 토큰 decimals 결정
      const getDecimals = (tokenAddress: string) => {
        if (tokenAddress === USDC_ADDRESS) return 6;
        return 18; // ETH, DKP, WETH
      };

      const tokenInDecimals = getDecimals(tokenIn);
      const tokenOutDecimals = getDecimals(tokenOut);

      // amountIn을 올바른 decimals로 변환
      const amountInWei = tokenInDecimals === 6 
        ? parseUnits(amountIn, 6)
        : parseEther(amountIn);

      const amountOutMinWei = tokenOutDecimals === 6
        ? parseUnits(amountOutMin, 6)
        : parseEther(amountOutMin);

             // ETH를 토큰으로 스왑 (ETH -> USDC, ETH -> DKP)
       if (tokenIn === WETH_ADDRESS) {
         console.log('🔄 Executing ETH -> Token swap...');
         console.log('Router address:', UNISWAP_V2_ROUTER);
         console.log('Amount out min:', amountOutMinWei.toString());
         console.log('Path:', path);
         console.log('User address:', address);
         console.log('Deadline:', deadlineTimestamp.toString());
         console.log('Value (ETH amount):', amountInWei.toString());
         
         try {
           writeContract({
             address: UNISWAP_V2_ROUTER as `0x${string}`,
             abi: ROUTER_ABI,
             functionName: 'swapExactETHForTokens',
             args: [
               amountOutMinWei,
               path,
               address as `0x${string}`,
               deadlineTimestamp
             ],
             value: amountInWei,
           });
           console.log('✅ writeContract called successfully');
         } catch (writeErr) {
           console.error('❌ writeContract error:', writeErr);
           throw writeErr;
         }
       }
      // 토큰을 ETH로 스왑 (USDC -> ETH, DKP -> ETH)
      else if (tokenOut === WETH_ADDRESS) {
        writeContract({
          address: UNISWAP_V2_ROUTER as `0x${string}`,
          abi: ROUTER_ABI,
          functionName: 'swapExactTokensForETH',
          args: [
            amountInWei,
            amountOutMinWei,
            path,
            address as `0x${string}`,
            deadlineTimestamp
          ],
        });
      }
      // 토큰을 토큰으로 스왑 (USDC -> DKP, DKP -> USDC)
      else {
        writeContract({
          address: UNISWAP_V2_ROUTER as `0x${string}`,
          abi: ROUTER_ABI,
          functionName: 'swapExactTokensForTokens',
          args: [
            amountInWei,
            amountOutMinWei,
            path,
            address as `0x${string}`,
            deadlineTimestamp
          ],
        });
      }
    } catch (err) {
      console.error('Swap error:', err);
      setError('Failed to execute swap');
    } finally {
      setIsLoading(false);
    }
  };

  // writeError가 있으면 로그 출력
  if (writeError) {
    console.error('❌ Write contract error:', writeError);
  }

  return {
    executeSwap,
    isLoading: isLoading || isConfirming || isPending,
    isSuccess,
    error: error || (writeError ? writeError.message : null),
    hash,
  };
} 