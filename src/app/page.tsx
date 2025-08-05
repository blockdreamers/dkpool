'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PasswordPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '2f4') {
      router.push('/dashboard');
    } else {
      setError('Incorrect password');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-black flex items-center justify-center">
      <div className="absolute inset-0">
        {/* Starry background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.1)_1px,transparent_1px),radial-gradient(circle_at_70%_70%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:60px_60px]"></div>
        </div>
        
        {/* Planet */}
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-t from-blue-600 to-blue-400 rounded-full opacity-30 blur-xl"></div>
        
        {/* Sun */}
        <div className="absolute top-20 right-20 w-32 h-32 bg-yellow-400 rounded-full opacity-60 blur-lg"></div>
      </div>

      <div className="relative z-10 bg-black/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 w-full max-w-md">
                       <div className="text-center mb-8">
                 <h1 className="text-4xl font-bold text-white mb-2">Dark Pool</h1>
                 <p className="text-xl text-white/80">UNIVERSE</p>
                 <p className="text-sm text-white/60 mt-2">A HYBRID DEX</p>
               </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-white/80 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Enter password"
              required
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
          >
            Enter Universe
          </button>
        </form>
      </div>
    </div>
  );
}
