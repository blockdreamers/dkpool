'use client';

import { useState, useEffect } from 'react';

interface Transaction {
  id: number;
  time: string;
  type: string;
  usd: string;
  tokenAmount1: string;
  tokenAmount2: string;
  wallet: string;
  timestamp: number;
  transactionHash: string;
}

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 실제 트랜잭션 데이터 가져오기
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/transactions');
      
      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }
      
      const data = await response.json();
      setTransactions(data.transactions || []);
      console.log('📊 Fetched actual transactions:', data.transactions);
    } catch (err) {
      console.error('❌ Error fetching transactions:', err);
      setError(err instanceof Error ? err.message : 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 시 데이터 가져오기
  useEffect(() => {
    fetchTransactions();
    
    // 30초마다 새로고침
    const interval = setInterval(fetchTransactions, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-white/60">Loading actual transactions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-red-400">Error: {error}</div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-white/60">No transactions found in DKP-ETH pool</div>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-white">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-3 px-2">Time</th>
            <th className="text-left py-3 px-2">Type</th>
            <th className="text-left py-3 px-2">USD</th>
            <th className="text-left py-3 px-2">Token Amount</th>
            <th className="text-left py-3 px-2">Token Amount</th>
            <th className="text-left py-3 px-2">Wallet</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
              <td className="py-3 px-2 text-white/60">{tx.time}</td>
              <td className="py-3 px-2">
                <div className="flex items-center space-x-2">
                  <span>{tx.type}</span>
                  <span>🟡</span>
                  <span>for</span>
                  <span>🔵</span>
                </div>
              </td>
              <td className="py-3 px-2 font-medium">{tx.usd}</td>
              <td className="py-3 px-2 text-white/80">{tx.tokenAmount1}</td>
              <td className="py-3 px-2 text-white/80">{tx.tokenAmount2}</td>
              <td className="py-3 px-2 text-white/60 font-mono">{tx.wallet}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
} 