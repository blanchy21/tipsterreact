'use client';

import React, { useState, useEffect } from 'react';
import { Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, Eye, EyeOff, RefreshCw, TrendingUp, History } from 'lucide-react';
import { useHiveAuth } from '@/lib/contexts/HiveAuthContext';
import { getHiveWalletBalances, getHivePrices, getWalletTransactions, WalletTransaction } from '@/lib/hive/hiveUtils';

interface WalletBalance {
  sportsBucks: number;
  arenaToken: number;
  hive: number;
  hbd: number;
  hp: number;
  savingsHbd: number;
  delegatedHive: number;
}

export default function WalletPage() {
  const [showBalances, setShowBalances] = useState(true);
  const [walletBalance, setWalletBalance] = useState<WalletBalance>({
    sportsBucks: 0,
    arenaToken: 0,
    hive: 0,
    hbd: 0,
    hp: 0,
    savingsHbd: 0,
    delegatedHive: 0
  });
  const [loading, setLoading] = useState(true);
  const [prices, setPrices] = useState({ hive: 0.25, hbd: 1.00 });
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const { hiveUser } = useHiveAuth();

  const fetchWalletBalances = async () => {
    if (!hiveUser?.username) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setLoadingTransactions(true);
      const [balances, currentPrices, txHistory] = await Promise.all([
        getHiveWalletBalances(hiveUser.username),
        getHivePrices(),
        getWalletTransactions(hiveUser.username, 100)
      ]);
      
      setPrices(currentPrices);
      setWalletBalance({
        sportsBucks: 0, // Coming soon
        arenaToken: 0, // Coming soon
        hive: balances.hive,
        hbd: balances.hbd,
        hp: balances.hp,
        savingsHbd: balances.savingsHbd,
        delegatedHive: balances.savingsHive || 0 // savingsHive is actually delegated HP
      });
      setTransactions(txHistory);
    } catch (error) {
      // Error fetching wallet balances
    } finally {
      setLoading(false);
      setLoadingTransactions(false);
    }
  };

  useEffect(() => {
    fetchWalletBalances();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiveUser?.username]);

  // Format transaction type for display
  const formatTransactionType = (type: string) => {
    const typeMap: { [key: string]: string } = {
      'transfer': 'Transfer',
      'transfer_to_vesting': 'Power Up',
      'withdraw_vesting': 'Power Down Start',
      'fill_vesting_withdraw': 'Power Down',
      'transfer_to_savings': 'To Savings',
      'transfer_from_savings': 'From Savings',
      'claim_reward_balance': 'Claim Rewards',
      'interest': 'Savings Interest',
      'delegate_vesting_shares': 'Delegation'
    };
    return typeMap[type] || type;
  };

  // Get transaction icon and color
  const getTransactionIcon = (type: string, from?: string, to?: string) => {
    const username = hiveUser?.username;
    
    if (type === 'claim_reward_balance') {
      return { icon: '🎁', color: 'text-green-400', bg: 'bg-green-500/20' };
    }
    if (type === 'interest') {
      return { icon: '💰', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    }
    if (type === 'transfer_to_vesting') {
      return { icon: '⚡', color: 'text-purple-400', bg: 'bg-purple-500/20' };
    }
    if (type === 'fill_vesting_withdraw') {
      return { icon: '🔓', color: 'text-blue-400', bg: 'bg-blue-500/20' };
    }
    if (type === 'transfer') {
      if (from === username) {
        return { icon: '📤', color: 'text-red-400', bg: 'bg-red-500/20' };
      }
      return { icon: '📥', color: 'text-green-400', bg: 'bg-green-500/20' };
    }
    if (type.includes('savings')) {
      return { icon: '🔒', color: 'text-cyan-400', bg: 'bg-cyan-500/20' };
    }
    if (type === 'delegate_vesting_shares') {
      return { icon: '🤝', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    }
    return { icon: '💼', color: 'text-gray-400', bg: 'bg-gray-500/20' };
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
        <div className="bg-black min-h-full">
          <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Sports Arena Wallet</h1>
              <p className="text-white/60 text-sm">
                {hiveUser?.username ? `@${hiveUser.username} - Hive blockchain assets` : 'Manage your Sports Arena and Hive blockchain assets'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={fetchWalletBalances}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="text-white/70 text-sm">Refresh</span>
            </button>
            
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
                {showBalances ? '0.00 SB' : '••••••'}
              </div>
              <p className="text-white/60 text-sm">Coming Soon</p>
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
                {showBalances ? '0.00 AT' : '••••••'}
              </div>
              <p className="text-white/60 text-sm">Coming Soon</p>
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
                {loading ? (
                  <div className="h-8 w-24 bg-white/10 animate-pulse rounded"></div>
                ) : showBalances ? (
                  `${walletBalance.hive.toFixed(3)} HIVE`
                ) : (
                  '••••••'
                )}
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
                {loading ? (
                  <div className="h-8 w-24 bg-white/10 animate-pulse rounded"></div>
                ) : showBalances ? (
                  `${walletBalance.hbd.toFixed(3)} HBD`
                ) : (
                  '••••••'
                )}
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
                {loading ? (
                  <div className="h-8 w-24 bg-white/10 animate-pulse rounded"></div>
                ) : showBalances ? (
                  `${walletBalance.hp.toLocaleString()} HP`
                ) : (
                  '••••••'
                )}
              </div>
              <p className="text-white/60 text-sm">Hive Power</p>
            </div>
          </div>

          {/* Additional Hive Info Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Delegated HIVE */}
            <div className="bg-gradient-to-br from-orange-500/5 to-red-500/5 border border-orange-500/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-orange-400 font-bold text-sm">↗️</span>
                  </div>
                  <span className="text-white/80 font-semibold">Delegated HIVE</span>
                </div>
              </div>
              <div className="text-xl font-bold text-white/90 mb-1">
                {loading ? (
                  <div className="h-7 w-20 bg-white/10 animate-pulse rounded"></div>
                ) : showBalances ? (
                  `${walletBalance.delegatedHive.toFixed(3)} HP`
                ) : (
                  '••••••'
                )}
              </div>
              <p className="text-white/50 text-xs">Delegated Out</p>
            </div>

            {/* Staked HBD (Savings) */}
            <div className="bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-green-400 font-bold text-sm">🔒</span>
                  </div>
                  <span className="text-white/80 font-semibold">Staked HBD</span>
                </div>
              </div>
              <div className="text-xl font-bold text-white/90 mb-1">
                {loading ? (
                  <div className="h-7 w-20 bg-white/10 animate-pulse rounded"></div>
                ) : showBalances ? (
                  `${walletBalance.savingsHbd.toFixed(3)} HBD`
                ) : (
                  '••••••'
                )}
              </div>
              <p className="text-white/50 text-xs">In Savings (20% APR)</p>
            </div>

            {/* Estimated Account Value */}
            <div className="bg-gradient-to-br from-purple-500/5 to-violet-500/5 border border-purple-500/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-purple-400 font-bold text-sm">💰</span>
                  </div>
                  <span className="text-white/80 font-semibold">Account Value</span>
                </div>
              </div>
              <div className="text-xl font-bold text-white/90 mb-1">
                {loading ? (
                  <div className="h-7 w-20 bg-white/10 animate-pulse rounded"></div>
                ) : showBalances ? (
                  (() => {
                    const totalHive = walletBalance.hive + walletBalance.hp - walletBalance.delegatedHive;
                    const totalHbd = walletBalance.hbd + walletBalance.savingsHbd;
                    const hiveValue = totalHive * prices.hive;
                    const hbdValue = totalHbd * prices.hbd;
                    const totalValue = hiveValue + hbdValue;
                    
                    // Debug logging
                    if (!loading) {
                      console.log('Account Value Calculation:');
                      console.log('HIVE:', walletBalance.hive, '+ HP:', walletBalance.hp, '- Delegated:', walletBalance.delegatedHive, '= Total HIVE:', totalHive);
                      console.log('HBD:', walletBalance.hbd, '+ Savings HBD:', walletBalance.savingsHbd, '= Total HBD:', totalHbd);
                      console.log('HIVE Value:', totalHive, '×', prices.hive, '=', hiveValue);
                      console.log('HBD Value:', totalHbd, '×', prices.hbd, '=', hbdValue);
                      console.log('Total Value:', totalValue);
                    }
                    
                    return `~$${totalValue.toFixed(2)}`;
                  })()
                ) : (
                  '••••••'
                )}
              </div>
              <p className="text-white/50 text-xs">Estimated USD Value</p>
            </div>
          </div>

          {/* Token Prices Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* HIVE Price */}
            <div className="bg-gradient-to-br from-yellow-500/5 to-amber-500/5 border border-yellow-500/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-yellow-400" />
                  </div>
                  <span className="text-white/80 font-semibold">HIVE Price</span>
                </div>
              </div>
              <div className="text-xl font-bold text-white/90 mb-1">
                {loading ? (
                  <div className="h-7 w-20 bg-white/10 animate-pulse rounded"></div>
                ) : (
                  `$${prices.hive.toFixed(4)}`
                )}
              </div>
              <p className="text-white/50 text-xs">USD per HIVE</p>
            </div>

            {/* HBD Price */}
            <div className="bg-gradient-to-br from-emerald-500/5 to-teal-500/5 border border-emerald-500/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <span className="text-white/80 font-semibold">HBD Price</span>
                </div>
              </div>
              <div className="text-xl font-bold text-white/90 mb-1">
                {loading ? (
                  <div className="h-7 w-20 bg-white/10 animate-pulse rounded"></div>
                ) : (
                  `$${prices.hbd.toFixed(4)}`
                )}
              </div>
              <p className="text-white/50 text-xs">USD per HBD</p>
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

        {/* Transaction History */}
        {hiveUser?.username && (
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <History className="w-5 h-5 text-white/70" />
              <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
            </div>
            
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              {loadingTransactions ? (
                <div className="p-8 text-center">
                  <RefreshCw className="w-8 h-8 text-white/50 animate-spin mx-auto mb-2" />
                  <p className="text-white/60">Loading transactions...</p>
                </div>
              ) : transactions.length === 0 ? (
                <div className="p-8 text-center">
                  <History className="w-12 h-12 text-white/30 mx-auto mb-2" />
                  <p className="text-white/60">No transactions yet</p>
                </div>
              ) : (
                <div className="divide-y divide-white/10 max-h-[600px] overflow-y-auto">
                  {transactions.map((tx) => {
                    const { icon, color, bg } = getTransactionIcon(tx.type, tx.from, tx.to);
                    const isOutgoing = tx.from === hiveUser.username;
                    
                    return (
                      <div key={tx.id} className="p-4 hover:bg-white/5 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                            <span className="text-lg">{icon}</span>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <h3 className={`font-semibold ${color}`}>
                                {formatTransactionType(tx.type)}
                              </h3>
                              <span className={`font-bold ${isOutgoing && tx.type === 'transfer' ? 'text-red-400' : 'text-green-400'}`}>
                                {isOutgoing && tx.type === 'transfer' ? '- ' : '+ '}
                                {tx.amount}
                              </span>
                            </div>
                            
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/60">
                              {tx.from && tx.type === 'transfer' && (
                                <span>
                                  {isOutgoing ? 'To' : 'From'}: 
                                  <span className="text-white/80 ml-1">@{isOutgoing ? tx.to : tx.from}</span>
                                </span>
                              )}
                              {tx.memo && (
                                <span className="truncate max-w-xs" title={tx.memo}>
                                  📝 {tx.memo}
                                </span>
                              )}
                              <span className="ml-auto">{formatTimestamp(tx.timestamp)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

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
