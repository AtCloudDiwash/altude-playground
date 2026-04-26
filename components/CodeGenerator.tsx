'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { TOKEN_CONFIG } from '@/lib/constants';
import { TransferConfig } from '@/types';

interface Props {
  config: TransferConfig;
}

export default function CodeGenerator({ config }: Props) {
  const [copied, setCopied] = useState(false);

  const isSol = config.token === 'SOL';
  const code = isSol
    ? buildSolTransferCode(config)
    : config.needsAccountCreation
    ? buildCreateAndSendCode(config)
    : buildSimpleTransferCode(config);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="rounded-xl border border-[#2a2a2a] bg-[#111111] overflow-hidden">
      <div className="px-6 py-4 border-b border-[#2a2a2a] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14F195]/20 text-[#14F195] text-sm font-bold">4</span>
          <div>
            <h2 className="text-white font-semibold text-base">Generated Code</h2>
            <p className="text-[#888] text-xs mt-0.5">
              Copy-paste ready TypeScript for{' '}
              <span className="font-semibold text-[#9945FF]">
                {isSol ? 'SOL transfer' : config.needsAccountCreation ? 'create account + transfer' : 'SPL token transfer'}
              </span>
            </p>
          </div>
        </div>

        <button
          onClick={copy}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
            copied
              ? 'bg-[#14F195]/20 text-[#14F195] border border-[#14F195]/30'
              : 'bg-[#9945FF]/20 text-[#9945FF] border border-[#9945FF]/30 hover:bg-[#9945FF]/30'
          }`}
        >
          {copied ? (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy Code
            </>
          )}
        </button>
      </div>

      {/* Template toggle info */}
      <div className="px-6 pt-4 flex gap-3">
        <TemplateBadge
          active={isSol}
          label="SOL Transfer"
          description="SystemProgram.transfer — no token accounts"
        />
        <TemplateBadge
          active={!isSol && !config.needsAccountCreation}
          label="SPL Token Transfer"
          description="Recipient already has a token account"
        />
        <TemplateBadge
          active={!isSol && config.needsAccountCreation}
          label="Create Account + Transfer"
          description="Creates token account then transfers"
        />
      </div>

      {/* Code block */}
      <div className="m-6 rounded-lg overflow-hidden border border-[#2a2a2a]">
        <div className="flex items-center justify-between bg-[#0d1117] px-4 py-2 border-b border-[#2a2a2a]">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
            <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
            <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
          </div>
          <span className="text-xs text-[#555] font-mono">transaction.ts</span>
          <span className="text-xs text-[#555]">TypeScript</span>
        </div>
        <div className="overflow-x-auto text-sm">
          <SyntaxHighlighter
            language="typescript"
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              padding: '1.25rem 1.5rem',
              background: '#0d1117',
              fontSize: '0.8rem',
              lineHeight: '1.65',
            }}
            showLineNumbers
            lineNumberStyle={{ color: '#444', fontSize: '0.7rem', paddingRight: '1.5rem', minWidth: '2.5rem' }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      </div>
    </section>
  );
}

function TemplateBadge({
  active, label, description,
}: { active: boolean; label: string; description: string }) {
  return (
    <div
      className={`flex-1 rounded-lg border px-3 py-2 text-xs transition ${
        active
          ? 'border-[#9945FF]/40 bg-[#9945FF]/10'
          : 'border-[#2a2a2a] bg-[#1a1a1a] opacity-50'
      }`}
    >
      <div className={`font-semibold ${active ? 'text-[#9945FF]' : 'text-[#666]'}`}>
        {active ? '✓ ' : ''}{label}
      </div>
      <div className="text-[#555] mt-0.5">{description}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

function buildSolTransferCode(cfg: TransferConfig): string {
  const lamports = Math.round(parseFloat(cfg.amount) * 1e9);

  return `import {
  Connection,
  Transaction,
  SystemProgram,
  PublicKey,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";

// ── Config ─────────────────────────────────────────────────────────────
const RPC_URL     = "https://api.devnet.solana.com";
const ALTUDE_URL  = "https://api.altude.so";
const ALTUDE_KEY  = process.env.ALTUDE_API_KEY!; // keep this server-side

const FROM_WALLET = new PublicKey("${cfg.fromWallet}");
const TO_WALLET   = new PublicKey("${cfg.recipientWallet}");
const LAMPORTS    = ${lamports}; // ${cfg.amount} SOL

// ── Build transaction ──────────────────────────────────────────────────
// SOL is the native currency — no token accounts needed.
// Every wallet can receive SOL directly via SystemProgram.transfer.
const connection = new Connection(RPC_URL, "confirmed");
const { blockhash } = await connection.getLatestBlockhash();

const tx = new Transaction({
  recentBlockhash: blockhash,
  feePayer: FROM_WALLET,
});

tx.add(
  SystemProgram.transfer({
    fromPubkey: FROM_WALLET,
    toPubkey:   TO_WALLET,
    lamports:   LAMPORTS,
  }),
);

// ── Sign ───────────────────────────────────────────────────────────────
const signedTx  = await wallet.signTransaction(tx);
const b64Signed = Buffer.from(signedTx.serialize()).toString("base64");

// ── Send via Altude Gas Station ────────────────────────────────────────
// The sender still needs SOL to cover the transfer amount itself,
// but Altude covers the transaction fee so no extra SOL is needed.
const res = await fetch(\`\${ALTUDE_URL}/api/Transaction/send\`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": ALTUDE_KEY,
  },
  body: JSON.stringify({ signedTransaction: b64Signed }),
});

if (!res.ok) throw new Error(\`Altude error: \${res.status}\`);

const { signature } = await res.json();
console.log(
  "✅ Sent \${cfg.amount} SOL:",
  \`https://explorer.solana.com/tx/\${signature}?cluster=devnet\`,
);
`;
}

function buildSimpleTransferCode(cfg: TransferConfig): string {
  const tokenCfg = TOKEN_CONFIG[cfg.token];
  const rawAmount = parseFloat(cfg.amount) * Math.pow(10, tokenCfg.decimals);

  return `import {
  Connection,
  Transaction,
  PublicKey,
} from "@solana/web3.js";
import {
  createTransferInstruction,
  getAssociatedTokenAddress,
} from "@solana/spl-token";

// ── Config ─────────────────────────────────────────────────────────────
const RPC_URL     = "https://api.devnet.solana.com";
const ALTUDE_URL  = "https://api.altude.so";
const ALTUDE_KEY  = process.env.ALTUDE_API_KEY!; // keep this server-side

const FROM_WALLET = new PublicKey("${cfg.fromWallet}");
const TO_WALLET   = new PublicKey("${cfg.recipientWallet}");
const MINT        = new PublicKey("${tokenCfg.mint}"); // ${cfg.token}
const DECIMALS    = ${tokenCfg.decimals};
const AMOUNT      = ${rawAmount}; // ${cfg.amount} ${cfg.token}

// ── Build transaction ──────────────────────────────────────────────────
const connection = new Connection(RPC_URL, "confirmed");
const { blockhash } = await connection.getLatestBlockhash();

// Derive associated token accounts (not the same as wallet addresses!)
const fromATA = await getAssociatedTokenAddress(MINT, FROM_WALLET);
const toATA   = await getAssociatedTokenAddress(MINT, TO_WALLET);
// Recipient's ATA: ${cfg.recipientTokenAccount}

const tx = new Transaction({
  recentBlockhash: blockhash,
  feePayer: FROM_WALLET, // Altude overrides this when broadcasting
});

tx.add(
  createTransferInstruction(
    fromATA,      // source token account
    toATA,        // destination token account
    FROM_WALLET,  // authority (owner of fromATA)
    AMOUNT,       // amount in base units (not UI amount)
  ),
);

// ── Sign ───────────────────────────────────────────────────────────────
// Use your wallet adapter — never expose private keys
const signedTx  = await wallet.signTransaction(tx);
const b64Signed = Buffer.from(signedTx.serialize()).toString("base64");

// ── Send via Altude Gas Station (zero SOL needed) ──────────────────────
const res = await fetch(\`\${ALTUDE_URL}/api/Transaction/send\`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": ALTUDE_KEY,
  },
  body: JSON.stringify({ signedTransaction: b64Signed }),
});

if (!res.ok) throw new Error(\`Altude error: \${res.status}\`);

const { signature } = await res.json();
console.log(
  "✅ Transaction sent:",
  \`https://explorer.solana.com/tx/\${signature}?cluster=devnet\`,
);
`;
}

function buildCreateAndSendCode(cfg: TransferConfig): string {
  const tokenCfg = TOKEN_CONFIG[cfg.token];
  const rawAmount = parseFloat(cfg.amount) * Math.pow(10, tokenCfg.decimals);

  return `import {
  Connection,
  Transaction,
  PublicKey,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getAssociatedTokenAddress,
} from "@solana/spl-token";

// ── Config ─────────────────────────────────────────────────────────────
const RPC_URL     = "https://api.devnet.solana.com";
const ALTUDE_URL  = "https://api.altude.so";
const ALTUDE_KEY  = process.env.ALTUDE_API_KEY!; // keep this server-side

const FROM_WALLET = new PublicKey("${cfg.fromWallet}");
const TO_WALLET   = new PublicKey("${cfg.recipientWallet}");
const MINT        = new PublicKey("${tokenCfg.mint}"); // ${cfg.token}
const DECIMALS    = ${tokenCfg.decimals};
const AMOUNT      = ${rawAmount}; // ${cfg.amount} ${cfg.token}

// ── Build transaction ──────────────────────────────────────────────────
const connection = new Connection(RPC_URL, "confirmed");
const { blockhash } = await connection.getLatestBlockhash();

const fromATA = await getAssociatedTokenAddress(MINT, FROM_WALLET);
const toATA   = await getAssociatedTokenAddress(MINT, TO_WALLET);
// New token account to be created: ${cfg.recipientTokenAccount}

const tx = new Transaction({
  recentBlockhash: blockhash,
  feePayer: FROM_WALLET, // Altude overrides this when broadcasting
});

// ── Instruction 1: Create recipient's associated token account ─────────
// The recipient has no ${cfg.token} account yet — must create it first.
// Altude pays the rent (~0.002 SOL) as part of the Gas Station service.
tx.add(
  createAssociatedTokenAccountInstruction(
    FROM_WALLET, // payer (fee covered by Altude)
    toATA,       // the new token account address (derived above)
    TO_WALLET,   // owner of the new account
    MINT,        // which token this account will hold
  ),
);

// ── Instruction 2: Transfer tokens ────────────────────────────────────
// Both instructions are in the same transaction = one signature, one fee.
tx.add(
  createTransferInstruction(
    fromATA,      // source token account
    toATA,        // destination (just created above)
    FROM_WALLET,  // authority
    AMOUNT,
  ),
);

// ── Sign ───────────────────────────────────────────────────────────────
const signedTx  = await wallet.signTransaction(tx);
const b64Signed = Buffer.from(signedTx.serialize()).toString("base64");

// ── Send via Altude Gas Station (zero SOL needed) ──────────────────────
const res = await fetch(\`\${ALTUDE_URL}/api/Transaction/send\`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": ALTUDE_KEY,
  },
  body: JSON.stringify({ signedTransaction: b64Signed }),
});

if (!res.ok) throw new Error(\`Altude error: \${res.status}\`);

const { signature } = await res.json();
console.log(
  "✅ Transaction sent:",
  \`https://explorer.solana.com/tx/\${signature}?cluster=devnet\`,
);
`;
}
