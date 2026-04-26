'use client';

import { useState } from 'react';
import WalletInspector from '@/components/WalletInspector';
import TransferSimulator from '@/components/TransferSimulator';
import TransactionBreakdown from '@/components/TransactionBreakdown';
import CodeGenerator from '@/components/CodeGenerator';
import { TransferConfig } from '@/types';

export default function Home() {
  const [fromWallet, setFromWallet] = useState('');
  const [transferConfig, setTransferConfig] = useState<TransferConfig | null>(null);

  return (
    <div className="min-h-screen bg-[#080808]">
      {/* Header */}
      <header className="border-b border-[#1e1e1e] bg-[#0a0a0a]">
        <div className="mx-auto max-w-4xl px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#9945FF] to-[#14F195] text-white font-bold text-sm">
              A
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-none">Altude Playground</h1>
              <p className="text-[#666] text-xs mt-0.5">Gas Station API for Solana — devnet</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-[#14F195] bg-[#14F195]/10 px-3 py-1.5 rounded-full border border-[#14F195]/20">
              <span className="h-1.5 w-1.5 rounded-full bg-[#14F195] animate-pulse" />
              Devnet
            </span>
            <a
              href="https://docs.altude.so"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#888] hover:text-white transition px-3 py-1.5 rounded-lg border border-[#2a2a2a] hover:border-[#444]"
            >
              Docs ↗
            </a>
          </div>
        </div>
      </header>

      {/* Hero blurb */}
      <div className="border-b border-[#1a1a1a] bg-gradient-to-b from-[#0d0d0d] to-[#080808]">
        <div className="mx-auto max-w-4xl px-6 py-8">
          <p className="text-[#aaa] text-sm leading-relaxed max-w-2xl">
            A live playground for the{' '}
            <a href="https://docs.altude.so" target="_blank" rel="noopener noreferrer" className="text-[#9945FF] hover:underline">
              Altude Gas Station API
            </a>
            . Paste a wallet to inspect balances, simulate a transfer, see exactly what instructions go in the transaction, and copy the production-ready TypeScript — without touching a single Solana doc.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { label: 'Zero SOL needed', color: '#14F195' },
              { label: 'Token account detection', color: '#9945FF' },
              { label: 'Copy-paste code', color: '#14F195' },
              { label: 'Devnet safe', color: '#9945FF' },
            ].map((badge) => (
              <span
                key={badge.label}
                className="text-xs px-2.5 py-1 rounded-full border font-medium"
                style={{
                  borderColor: `${badge.color}30`,
                  backgroundColor: `${badge.color}10`,
                  color: badge.color,
                }}
              >
                {badge.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="mx-auto max-w-4xl px-6 py-8 space-y-6">
        {/* Step 1: Wallet Inspector */}
        <WalletInspector onWalletSet={setFromWallet} />

        {/* Step 2: Transfer Simulator */}
        <TransferSimulator
          fromWallet={fromWallet}
          onConfigChange={setTransferConfig}
        />

        {/* Steps 3 & 4 — only shown once transfer config is ready */}
        {transferConfig ? (
          <>
            <TransactionBreakdown config={transferConfig} />
            <CodeGenerator config={transferConfig} />
          </>
        ) : (
          <PlaceholderSteps />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1e1e1e] mt-12 py-8">
        <div className="mx-auto max-w-4xl px-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-[#555]">
          <p>
            Built for{' '}
            <a href="https://altude.so" target="_blank" rel="noopener noreferrer" className="text-[#9945FF] hover:underline">
              Altude
            </a>{' '}
            — gasless Solana transactions
          </p>
          <div className="flex gap-4">
            <a href="https://docs.altude.so" target="_blank" rel="noopener noreferrer" className="hover:text-[#aaa] transition">Documentation</a>
            <a href="https://docs.altude.so/api-reference/introduction" target="_blank" rel="noopener noreferrer" className="hover:text-[#aaa] transition">API Reference</a>
            <a href="https://explorer.solana.com/?cluster=devnet" target="_blank" rel="noopener noreferrer" className="hover:text-[#aaa] transition">Explorer</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PlaceholderSteps() {
  return (
    <div className="space-y-4">
      {[
        { num: 3, label: 'Transaction Breakdown', desc: 'Fill in Step 2 to see what goes in your transaction' },
        { num: 4, label: 'Generated Code', desc: 'Fill in Step 2 to get copy-paste ready TypeScript' },
      ].map((s) => (
        <div key={s.num} className="rounded-xl border border-dashed border-[#222] bg-[#0e0e0e] px-6 py-5 flex items-center gap-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1a1a] text-[#444] text-sm font-bold border border-[#2a2a2a]">
            {s.num}
          </span>
          <div>
            <p className="text-[#555] font-medium text-sm">{s.label}</p>
            <p className="text-[#444] text-xs mt-0.5">{s.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
