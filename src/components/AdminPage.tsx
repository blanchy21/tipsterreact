'use client';

import React from 'react';
import { Database, Users, FileText } from 'lucide-react';
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';

const AdminPage: React.FC = () => {
  const { user, hiveUser } = useHiveAuth();

  return (
    <div className="w-full text-gray-100 font-[Inter] bg-gradient-to-br from-slate-900 to-[#2c1376]/70 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Admin Panel</h1>
          <p className="text-neutral-400">Hive Blockchain Administration</p>
        </div>

        {/* Hive Blockchain Info */}
        <div className="bg-gradient-to-r from-red-500/20 to-red-600/20 rounded-2xl p-6 border border-red-500/50 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-500/30 rounded-xl">
              <Database className="w-6 h-6 text-red-300" />
            </div>
            <h2 className="text-xl font-semibold text-white">Hive Blockchain Powered</h2>
          </div>
          <div className="space-y-3 text-neutral-200">
            <p>This application now uses the <strong>Hive Blockchain</strong> for all data storage and authentication.</p>
            <p>🔗 All posts, comments, and user data are stored immutably on the blockchain.</p>
            <p>🔐 Authentication via Hive Keychain or Hivesigner (decentralized).</p>
            <p>💰 Zero transaction fees - uses Resource Credits based on Hive Power.</p>
          </div>
        </div>

        {/* Current User Info */}
        {user && hiveUser && (
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-xl">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <h2 className="text-xl font-semibold text-white">Current User</h2>
            </div>
            <div className="space-y-2 text-neutral-300">
              <p><strong>Handle:</strong> {user.handle}</p>
              <p><strong>Hive Username:</strong> {hiveUser.username}</p>
              <p><strong>Auth Method:</strong> {hiveUser.authMethod === 'keychain' ? 'Hive Keychain' : 'Hivesigner'}</p>
              {hiveUser.publicKeys?.posting && (
                <p className="text-xs"><strong>Posting Key:</strong> {hiveUser.publicKeys.posting.substring(0, 20)}...</p>
              )}
            </div>
          </div>
        )}

        {/* Blockchain Info */}
        <div className="mt-8 bg-white/5 rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-500/20 rounded-xl">
              <FileText className="w-6 h-6 text-green-400" />
            </div>
            <h2 className="text-xl font-semibold text-white">Blockchain Features</h2>
          </div>
          <div className="space-y-3 text-neutral-300">
            <p><strong>Data Storage:</strong> All data stored on Hive blockchain via custom_json operations</p>
            <p><strong>Authentication:</strong> Decentralized via Hive Keychain browser extension</p>
            <p><strong>User Accounts:</strong> Existing Hive accounts (create at hive.blog)</p>
            <p><strong>Posts:</strong> Immutable blockchain records with custom_json ID: sportsarena_post</p>
            <p><strong>Social Features:</strong> Native Hive follow/unfollow operations</p>
            <p><strong>Cost:</strong> FREE - No monthly fees, no transaction costs</p>
          </div>
        </div>

        {/* Links */}
        <div className="mt-8 grid md:grid-cols-2 gap-4">
          <a
            href="/hive-demo"
            className="bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/50 rounded-xl p-4 transition-colors"
          >
            <h3 className="text-white font-semibold mb-2">🎯 Try Hive Demo</h3>
            <p className="text-neutral-300 text-sm">Test the Hive authentication and features</p>
          </a>
          <a
            href="https://hive.blog"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 rounded-xl p-4 transition-colors"
          >
            <h3 className="text-white font-semibold mb-2">🌐 Create Hive Account</h3>
            <p className="text-neutral-300 text-sm">Get started with a free Hive blockchain account</p>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
