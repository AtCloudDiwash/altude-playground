'use client';

import { useState } from 'react';
import { fetchBalance, fetchHistory, HistoryItem } from '@/lib/altude';
import { isValidPublicKey, shortAddress, formatBalance, formatBlockTime, fetchSolBalance } from '@/lib/solana';
import { TOKEN_CONFIG } from '@/lib/constants';

interface Props {
  onWalletSet: (address: string) => void;
}

interface WalletData {
  address: string;
  solBalance: number | null;
  usdcBalance: number | null;
  kinBalance: number | null;
  history: HistoryItem[];
}

export default function WalletInspector({ onWalletSet }: Props) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<WalletData | null>(null);

  const inspect = async () => {
    const address = input.trim();
    if (!address) return;

    if (!isValidPublicKey(address)) {
      setError('Invalid Solana address — must be a base58 public key.');
      return;
    }

    setLoading(true);
    setError(null);
    setData(null);

    const [solRes, usdcRes, kinRes, histRes] = await Promise.allSettled([
      fetchSolBalance(address),
      fetchBalance(address, TOKEN_CONFIG.USDC.mint),
      fetchBalance(address, TOKEN_CONFIG.KIN.mint),
      fetchHistory(address),
    ]);

    // Only hard-fail if every single call failed
    if (
      solRes.status === 'rejected' &&
      usdcRes.status === 'rejected' &&
      kinRes.status === 'rejected' &&
      histRes.status === 'rejected'
    ) {
      setError(
        (solRes as PromiseRejectedResult).reason?.message ||
          'Failed to fetch wallet data. Check the address and try again.',
      );
      setLoading(false);
      return;
    }

    setData({
      address,
      solBalance: solRes.status === 'fulfilled' ? solRes.value : null,
      usdcBalance: usdcRes.status === 'fulfilled' ? usdcRes.value : null,
      kinBalance: kinRes.status === 'fulfilled' ? kinRes.value : null,
      history: histRes.status === 'fulfilled' ? histRes.value : [],
    });

    onWalletSet(address);
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') inspect();
  };

  return (
    <section className="rounded-xl border border-[#2a2a2a] bg-[#111111] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#2a2a2a] flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#9945FF]/20 text-[#9945FF] text-sm font-bold">
          1
        </span>
        <div>
          <h2 className="text-white font-semibold text-base">Wallet Inspector</h2>
          <p className="text-[#888] text-xs mt-0.5">
            Paste any Solana wallet address — SOL balance comes from devnet RPC, token balances via Altude API
          </p>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Input row */}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => { setInput(e.target.value); setError(null); }}
            onKeyDown={handleKeyDown}
            placeholder="Enter Solana wallet address (e.g. 7Vk9mxS…)"
            className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-[#555] focus:outline-none focus:border-[#9945FF]/60 focus:ring-1 focus:ring-[#9945FF]/30 font-mono transition"
          />
          <button
            onClick={inspect}
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-lg bg-[#9945FF] hover:bg-[#8835EF] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Loading…
              </span>
            ) : (
              'Inspect'
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <svg className="h-4 w-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Results */}
        {data && (
          <div className="space-y-5">
            {/* Address confirmed */}
            <div className="flex items-center gap-2 text-xs text-[#888]">
              <svg className="h-3.5 w-3.5 text-[#14F195]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-[#14F195] font-semibold">Wallet found</span>
              <span className="font-mono text-[#aaa] bg-[#1a1a1a] px-2 py-0.5 rounded">
                {shortAddress(data.address)}
              </span>
            </div>

            {/* Balance grid: SOL + USDC + KIN */}
            <div className="grid grid-cols-3 gap-3">
              <BalanceCard
                symbol="SOL"
                label="Native SOL"
                source="devnet RPC"
                displayValue={data.solBalance !== null ? data.solBalance.toFixed(4) : null}
                subValue={data.solBalance !== null ? `${(data.solBalance * 1e9).toLocaleString()} lamports` : null}
                color="#9945FF"
                icon="◎"
              />
              <BalanceCard
                symbol="USDC"
                label="USD Coin"
                source="Altude API"
                displayValue={data.usdcBalance !== null ? formatBalance(data.usdcBalance, TOKEN_CONFIG.USDC.decimals) : null}
                subValue={data.usdcBalance !== null ? `${data.usdcBalance.toLocaleString()} base units` : null}
                color="#14F195"
                icon="$"
              />
              <BalanceCard
                symbol="KIN"
                label="Kin"
                source="Altude API"
                displayValue={data.kinBalance !== null ? formatBalance(data.kinBalance, TOKEN_CONFIG.KIN.decimals) : null}
                subValue={data.kinBalance !== null ? `${data.kinBalance.toLocaleString()} base units` : null}
                color="#9945FF"
                icon="K"
              />
            </div>

            {/* Note about token balances */}
            {(data.usdcBalance === 0 || data.kinBalance === 0) && (
              <p className="text-xs text-[#555] flex items-center gap-1.5">
                <svg className="h-3.5 w-3.5 text-[#555]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Token balances of 0 mean this wallet has no USDC/KIN token account on devnet — that&apos;s normal for SOL-only wallets.
              </p>
            )}

            {/* Transaction history */}
            <div>
              <h3 className="text-xs font-semibold text-[#888] uppercase tracking-widest mb-3">
                Transaction History ({data.history.length})
              </h3>
              {data.history.length === 0 ? (
                <p className="text-sm text-[#666] py-4 text-center">No transactions found for this wallet.</p>
              ) : (
                <div className="rounded-lg border border-[#2a2a2a] overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-[#1a1a1a] text-[#666] uppercase tracking-wider">
                        <th className="px-4 py-2.5 text-left">Signature</th>
                        <th className="px-4 py-2.5 text-left">Time</th>
                        <th className="px-4 py-2.5 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.history.slice(0, 10).map((tx, i) => (
                        <tr key={tx.signature || i} className="border-t border-[#2a2a2a] hover:bg-[#1a1a1a] transition">
                          <td className="px-4 py-2.5 font-mono text-[#aaa]">
                            <a
                              href={`https://explorer.solana.com/tx/${tx.signature}?cluster=devnet`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#9945FF] transition"
                            >
                              {shortAddress(tx.signature || '—')}
                            </a>
                          </td>
                          <td className="px-4 py-2.5 text-[#666]">{formatBlockTime(tx.blockTime)}</td>
                          <td className="px-4 py-2.5">
                            <StatusBadge err={tx.err} status={tx.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {data.history.length > 10 && (
                    <p className="text-center text-xs text-[#555] py-2 border-t border-[#2a2a2a]">
                      Showing 10 of {data.history.length} transactions
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function BalanceCard({
  symbol, label, source, displayValue, subValue, color, icon,
}: {
  symbol: string;
  label: string;
  source: string;
  displayValue: string | null;
  subValue: string | null;
  color: string;
  icon: string;
}) {
  return (
    <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-4">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {icon}
          </span>
          <span className="text-xs font-semibold text-[#888] uppercase tracking-wider">{symbol}</span>
        </div>
      </div>
      <p className="text-[10px] text-[#555] mb-2">{label} · {source}</p>
      {displayValue === null ? (
        <p className="text-sm text-[#666]">Unavailable</p>
      ) : (
        <>
          <p className="text-xl font-bold text-white">{displayValue}</p>
          {subValue && <p className="text-[10px] text-[#555] mt-1">{subValue}</p>}
        </>
      )}
    </div>
  );
}

function StatusBadge({ err, status }: { err?: unknown; status?: string }) {
  const isSuccess = !err && status !== 'error' && status !== 'failed';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        isSuccess ? 'bg-[#14F195]/10 text-[#14F195]' : 'bg-red-500/10 text-red-400'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isSuccess ? 'bg-[#14F195]' : 'bg-red-400'}`} />
      {isSuccess ? 'Success' : 'Failed'}
    </span>
  );
}
