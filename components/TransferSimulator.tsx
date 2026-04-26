'use client';

import { useState, useEffect, useRef } from 'react';
import { isValidPublicKey, shortAddress, checkTokenAccountExists } from '@/lib/solana';
import { TOKEN_CONFIG, TokenSymbol } from '@/lib/constants';
import { TransferConfig } from '@/types';

interface Props {
  fromWallet: string;
  onConfigChange: (config: TransferConfig | null) => void;
}

export default function TransferSimulator({ fromWallet, onConfigChange }: Props) {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [token, setToken] = useState<TokenSymbol>('SOL');
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [accountInfo, setAccountInfo] = useState<{ exists: boolean; address: string } | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSol = token === 'SOL';

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setAccountInfo(null);
    setCheckError(null);
    onConfigChange(null);

    const trimmed = recipient.trim();
    if (!trimmed || !isValidPublicKey(trimmed) || !fromWallet) return;

    // SOL can always be received — no token account check needed
    if (isSol) {
      setAccountInfo({ exists: true, address: trimmed });
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setChecking(true);
      try {
        const result = await checkTokenAccountExists(trimmed, TOKEN_CONFIG[token].mint);
        setAccountInfo(result);
      } catch {
        setCheckError('Could not check token account — RPC may be unavailable.');
      } finally {
        setChecking(false);
      }
    }, 600);
  }, [recipient, token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Emit config whenever all inputs are valid
  useEffect(() => {
    const trimmed = recipient.trim();
    if (!fromWallet || !trimmed || !amount || !accountInfo) { onConfigChange(null); return; }
    if (!isValidPublicKey(trimmed)) { onConfigChange(null); return; }
    if (parseFloat(amount) <= 0) { onConfigChange(null); return; }

    onConfigChange({
      fromWallet,
      recipientWallet: trimmed,
      amount,
      token,
      needsAccountCreation: !isSol && !accountInfo.exists,
      recipientTokenAccount: accountInfo.address,
    });
  }, [fromWallet, recipient, amount, token, accountInfo]); // eslint-disable-line react-hooks/exhaustive-deps

  const recipientValid = !!recipient.trim() && isValidPublicKey(recipient.trim());

  return (
    <section className="rounded-xl border border-[#2a2a2a] bg-[#111111] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#2a2a2a] flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14F195]/20 text-[#14F195] text-sm font-bold">
          2
        </span>
        <div>
          <h2 className="text-white font-semibold text-base">Transfer Simulator</h2>
          <p className="text-[#888] text-xs mt-0.5">
            Simulate SOL or token transfer — auto-detects if a token account needs to be created
          </p>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* From wallet */}
        <div>
          <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-1.5">
            From Wallet
          </label>
          {fromWallet ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-[#14F195]" />
              <span className="font-mono text-sm text-[#aaa]">{shortAddress(fromWallet)}</span>
              <span className="ml-auto text-xs text-[#555]">from Wallet Inspector</span>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#333] bg-[#1a1a1a] px-4 py-2.5 text-sm text-[#555]">
              Inspect a wallet in Step 1 first
            </div>
          )}
        </div>

        {/* Recipient + token selector */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-1.5">
              Recipient Wallet
            </label>
            <div className="relative">
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Recipient's Solana address"
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-[#555] focus:outline-none focus:border-[#9945FF]/60 focus:ring-1 focus:ring-[#9945FF]/30 font-mono transition pr-10"
              />
              {checking && (
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-[#9945FF]" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-1.5">
              Token
            </label>
            <div className="flex rounded-lg border border-[#2a2a2a] overflow-hidden">
              {(['SOL', 'USDC', 'KIN'] as TokenSymbol[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setToken(t)}
                  className={`flex-1 py-2.5 text-sm font-semibold transition ${
                    token === t
                      ? 'bg-[#9945FF] text-white'
                      : 'bg-[#1a1a1a] text-[#888] hover:text-white hover:bg-[#222]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-semibold text-[#888] uppercase tracking-wider mb-1.5">
            Amount
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              step={isSol ? '0.000000001' : '0.000001'}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-[#555] focus:outline-none focus:border-[#9945FF]/60 focus:ring-1 focus:ring-[#9945FF]/30 transition"
            />
            <span className="flex items-center px-4 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] text-sm font-semibold text-[#888]">
              {token}
            </span>
          </div>
          {amount && parseFloat(amount) > 0 && (
            <p className="text-xs text-[#555] mt-1">
              = {Math.round(parseFloat(amount) * Math.pow(10, TOKEN_CONFIG[token].decimals)).toLocaleString()}{' '}
              {isSol ? 'lamports' : 'base units'}
            </p>
          )}
        </div>

        {/* Status messages */}
        {recipient.trim() && !isValidPublicKey(recipient.trim()) && (
          <StatusBox type="error" message="Invalid recipient address — must be a valid Solana public key." />
        )}

        {checkError && <StatusBox type="error" message={checkError} />}

        {/* SOL: always straightforward */}
        {isSol && recipientValid && (
          <StatusBox
            type="success"
            message="SOL transfer — no token account needed. Every wallet can receive SOL directly."
            detail="Uses SystemProgram.transfer — single instruction, no account creation step."
          />
        )}

        {/* SPL token: show account detection result */}
        {!isSol && accountInfo && recipientValid && !checkError && (
          accountInfo.exists ? (
            <StatusBox
              type="success"
              message="Recipient has a token account — simple transfer only."
              detail={`Token account: ${shortAddress(accountInfo.address)}`}
            />
          ) : (
            <StatusBox
              type="warning"
              message="Recipient has no token account — transaction will create one first, then transfer."
              detail="Altude pays the account-creation rent (~0.002 SOL) on behalf of the user."
            />
          )
        )}
      </div>
    </section>
  );
}

function StatusBox({
  type, message, detail,
}: { type: 'success' | 'warning' | 'error'; message: string; detail?: string }) {
  const styles = {
    success: { border: 'border-[#14F195]/30', bg: 'bg-[#14F195]/5', icon: '✅', text: 'text-[#14F195]' },
    warning: { border: 'border-yellow-500/30', bg: 'bg-yellow-500/5', icon: '⚠️', text: 'text-yellow-400' },
    error:   { border: 'border-red-500/30',    bg: 'bg-red-500/5',    icon: '❌', text: 'text-red-400'   },
  }[type];

  return (
    <div className={`rounded-lg border ${styles.border} ${styles.bg} px-4 py-3`}>
      <p className={`text-sm font-medium ${styles.text}`}>{styles.icon} {message}</p>
      {detail && <p className="text-xs text-[#666] mt-1 ml-5">{detail}</p>}
    </div>
  );
}
