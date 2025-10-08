'use client';

import React, { useState } from 'react';
import { Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, Eye, EyeOff } from 'lucide-react';

interface WalletBalance {
  sportsBucks: number;
  arenaToken: number;
  hive: number;
  hbd: number;
  hp: number;
}

export default function WalletPage() {
  const [showBalances, setShowBalances] = useState(true);
  const [walletBalance] = useState<WalletBalance>({
    sportsBucks: 5420.50,
    arenaToken: 1250.25,
    hive: 1250.75,
    hbd: 850.25,
    hp: 15000
  });

  return (
    <div className="flex-1 overflow-y-auto bg-[#0A0A14]">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Sports Arena Wallet</h1>
              <p className="text-white/60 text-sm">Manage your Sports Arena and Hive blockchain assets</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowBalances(!showBalances)}
            className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
          >
            {showBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="text-white/70 text-sm">
              {showBalances ? 'Hide' : 'Show'} Balances
            </span>
          </button>
        </div>

        {/* Sports Arena Tokens */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full"></div>
            Sports Arena Native Tokens
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Sports Bucks Balance */}
            <div className="bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">SB</span>
                  </div>
                  <span className="text-white font-semibold">Sports Bucks</span>
                </div>
                <CreditCard className="w-5 h-5 text-violet-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {showBalances ? walletBalance.sportsBucks.toLocaleString() : '••••••'}
              </div>
              <p className="text-white/60 text-sm">Layer 2 Token</p>
            </div>

            {/* Arena Token Balance */}
            <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">AT</span>
                  </div>
                  <span className="text-white font-semibold">Arena Token</span>
                </div>
                <CreditCard className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {showBalances ? walletBalance.arenaToken.toLocaleString() : '••••••'}
              </div>
              <p className="text-white/60 text-sm">Governance Token</p>
            </div>
          </div>
        </div>

        {/* Hive Blockchain Tokens */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-full"></div>
            Hive Blockchain Tokens
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* HIVE Balance */}
            <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">H</span>
                  </div>
                  <span className="text-white font-semibold">HIVE</span>
                </div>
                <CreditCard className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {showBalances ? walletBalance.hive.toLocaleString() : '••••••'}
              </div>
              <p className="text-white/60 text-sm">Liquid Balance</p>
            </div>

            {/* HBD Balance */}
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">$</span>
                  </div>
                  <span className="text-white font-semibold">HBD</span>
                </div>
                <CreditCard className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {showBalances ? walletBalance.hbd.toLocaleString() : '••••••'}
              </div>
              <p className="text-white/60 text-sm">Stablecoin</p>
            </div>

            {/* HP Balance */}
            <div className="bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">HP</span>
                  </div>
                  <span className="text-white font-semibold">HP</span>
                </div>
                <CreditCard className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {showBalances ? walletBalance.hp.toLocaleString() : '••••••'}
              </div>
              <p className="text-white/60 text-sm">Hive Power</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <button className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl hover:from-green-500/30 hover:to-emerald-500/30 transition-all">
            <ArrowUpRight className="w-5 h-5 text-green-400" />
            <span className="text-green-400 font-semibold">Send</span>
          </button>
          
          <button className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-xl hover:from-blue-500/30 hover:to-cyan-500/30 transition-all">
            <ArrowDownLeft className="w-5 h-5 text-blue-400" />
            <span className="text-blue-400 font-semibold">Receive</span>
          </button>
        </div>

        {/* Coming Soon Section */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Sports Arena & Hive Integration Coming Soon</h3>
          <p className="text-white/70 mb-6 max-w-md mx-auto">
            We&apos;re building a comprehensive token ecosystem with Sports Bucks, Arena Tokens, 
            and Hive blockchain integration for seamless transactions and governance.
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-sm text-white/60">
            <span className="px-3 py-1 bg-violet-500/20 rounded-full">Sports Bucks (SB)</span>
            <span className="px-3 py-1 bg-blue-500/20 rounded-full">Arena Token (AT)</span>
            <span className="px-3 py-1 bg-orange-500/20 rounded-full">Hive Integration</span>
            <span className="px-3 py-1 bg-green-500/20 rounded-full">Governance</span>
          </div>
        </div>
      </div>
    </div>
  );
}
