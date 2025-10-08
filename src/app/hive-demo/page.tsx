'use client';

import React from 'react';
import { HiveAuthProvider } from '@/lib/contexts/HiveAuthContext';
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';
import HiveLoginForm from '@/components/HiveLoginForm';
import HiveProfileDisplay from '@/components/HiveProfileDisplay';

function HiveDemoContent() {
  const { user, loading } = useHiveAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/70">Loading Hive integration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A14] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Hive Blockchain Integration Demo
          </h1>
          <p className="text-white/70 text-lg">
            Decentralized authentication and data storage powered by Hive
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">Secure Login</h3>
            <p className="text-white/60 text-sm">
              Sign in with Hive Keychain or Hivesigner. Your keys stay in your control.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-violet-600 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">Blockchain Data</h3>
            <p className="text-white/60 text-sm">
              All data stored immutably on Hive blockchain. True ownership guaranteed.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-6">
            <div className="w-12 h-12 bg-gradient-to-br from-fuchsia-500 to-fuchsia-600 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">Zero Fees</h3>
            <p className="text-white/60 text-sm">
              No transaction fees. Uses Resource Credits based on your Hive Power.
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {!user ? (
            <>
              <HiveLoginForm />
              
              {/* Help Section */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                <h3 className="text-white font-semibold mb-4">Getting Started</h3>
                <ol className="space-y-3 text-white/70 text-sm">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center text-white text-xs">1</span>
                    <span>
                      Install{' '}
                      <a 
                        href="https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-400 hover:text-violet-300 underline"
                      >
                        Hive Keychain
                      </a>
                      {' '}browser extension
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center text-white text-xs">2</span>
                    <span>
                      Create a Hive account at{' '}
                      <a 
                        href="https://hive.blog"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-400 hover:text-violet-300 underline"
                      >
                        Hive.blog
                      </a>
                      {' or '}
                      <a 
                        href="https://peakd.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-400 hover:text-violet-300 underline"
                      >
                        PeakD
                      </a>
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center text-white text-xs">3</span>
                    <span>Enter your Hive username above and sign in!</span>
                  </li>
                </ol>
              </div>
            </>
          ) : (
            <HiveProfileDisplay />
          )}
        </div>

        {/* Documentation Link */}
        <div className="mt-12 text-center">
          <a
            href="/HIVE_MIGRATION_GUIDE.md"
            className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Read the Migration Guide</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function HiveDemoPage() {
  return (
    <HiveAuthProvider>
      <HiveDemoContent />
    </HiveAuthProvider>
  );
}

