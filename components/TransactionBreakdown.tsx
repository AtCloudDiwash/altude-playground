'use client';

import { TOKEN_CONFIG } from '@/lib/constants';
import { shortAddress } from '@/lib/solana';
import { TransferConfig } from '@/types';

interface Props {
  config: TransferConfig;
}

export default function TransactionBreakdown({ config }: Props) {
  const { fromWallet, recipientWallet, amount, token, needsAccountCreation, recipientTokenAccount } = config;
  const tokenCfg = TOKEN_CONFIG[token];
  const rawAmount = Math.round(parseFloat(amount) * Math.pow(10, tokenCfg.decimals));
  const isSol = token === 'SOL';

  // SOL transfer — single SystemProgram.transfer instruction
  if (isSol) {
    const solSteps: Step[] = [
      {
        number: 1,
        label: 'SOL Transfer (SystemProgram)',
        color: 'purple',
        icon: (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        ),
        fields: [
          { key: 'From',    value: shortAddress(fromWallet) },
          { key: 'To',      value: shortAddress(recipientWallet) },
          { key: 'Lamports', value: `${rawAmount.toLocaleString()} (${amount} SOL)` },
          { key: 'Program', value: 'SystemProgram', note: 'no token account needed' },
        ],
        pill: 'Instruction 1 of 1',
      },
      {
        number: 2,
        label: 'Sign Transaction',
        color: 'green',
        icon: (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11l6.586-6.586a2 2 0 112.828 2.828L11.828 13.828a4 4 0 01-1.414.828l-3 1 1-3a4 4 0 01.828-1.414z" />
          </svg>
        ),
        fields: [{ key: 'Signer', value: shortAddress(fromWallet), note: 'signed with your wallet' }],
        pill: 'Required',
      },
      {
        number: 3,
        label: 'Altude Broadcasts (Gasless)',
        color: 'altude',
        icon: (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        ),
        fields: [
          { key: 'Endpoint', value: 'POST /api/Transaction/send' },
          { key: 'Fee payer', value: 'Altude Gas Station', note: 'user needs 0 SOL for fees' },
        ],
        pill: 'No gas fees',
      },
    ];

    return <BreakdownLayout config={config} steps={solSteps} badge="SOL Transfer" badgeColor="purple" />;
  }

  const steps: Step[] = needsAccountCreation
    ? [
        {
          number: 1,
          label: 'Create Associated Token Account',
          color: 'yellow',
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          ),
          fields: [
            { key: 'Payer',    value: shortAddress(fromWallet),       note: 'Altude covers this fee' },
            { key: 'New ATA',  value: shortAddress(recipientTokenAccount) },
            { key: 'Owner',    value: shortAddress(recipientWallet) },
            { key: 'Mint',     value: shortAddress(tokenCfg.mint) },
          ],
          pill: 'Instruction 1 of 2',
        },
        {
          number: 2,
          label: 'Transfer Tokens',
          color: 'purple',
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          ),
          fields: [
            { key: 'From ATA', value: `${shortAddress(fromWallet)} (ATA)` },
            { key: 'To ATA',   value: shortAddress(recipientTokenAccount) },
            { key: 'Authority', value: shortAddress(fromWallet) },
            { key: 'Amount',   value: `${rawAmount.toLocaleString()} (${amount} ${token})` },
          ],
          pill: 'Instruction 2 of 2',
        },
        {
          number: 3,
          label: 'Sign Transaction',
          color: 'green',
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11l6.586-6.586a2 2 0 112.828 2.828L11.828 13.828a4 4 0 01-1.414.828l-3 1 1-3a4 4 0 01.828-1.414z" />
            </svg>
          ),
          fields: [{ key: 'Signer', value: shortAddress(fromWallet), note: 'signed with your wallet' }],
          pill: 'Required',
        },
        {
          number: 4,
          label: 'Altude Broadcasts (Gasless)',
          color: 'altude',
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          ),
          fields: [
            { key: 'Endpoint', value: 'POST /api/Transaction/send' },
            { key: 'Fee payer', value: 'Altude Gas Station', note: 'user needs 0 SOL' },
          ],
          pill: 'No SOL needed',
        },
      ]
    : [
        {
          number: 1,
          label: 'Transfer Tokens',
          color: 'purple',
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          ),
          fields: [
            { key: 'From ATA', value: `${shortAddress(fromWallet)} (ATA)` },
            { key: 'To ATA',   value: shortAddress(recipientTokenAccount) },
            { key: 'Authority', value: shortAddress(fromWallet) },
            { key: 'Amount',   value: `${rawAmount.toLocaleString()} (${amount} ${token})` },
          ],
          pill: 'Instruction 1 of 1',
        },
        {
          number: 2,
          label: 'Sign Transaction',
          color: 'green',
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11l6.586-6.586a2 2 0 112.828 2.828L11.828 13.828a4 4 0 01-1.414.828l-3 1 1-3a4 4 0 01.828-1.414z" />
            </svg>
          ),
          fields: [{ key: 'Signer', value: shortAddress(fromWallet), note: 'signed with your wallet' }],
          pill: 'Required',
        },
        {
          number: 3,
          label: 'Altude Broadcasts (Gasless)',
          color: 'altude',
          icon: (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          ),
          fields: [
            { key: 'Endpoint', value: 'POST /api/Transaction/send' },
            { key: 'Fee payer', value: 'Altude Gas Station', note: 'user needs 0 SOL' },
          ],
          pill: 'No SOL needed',
        },
      ];

  const badge = needsAccountCreation ? 'Create + Transfer' : 'Simple Transfer';
  const badgeColor = needsAccountCreation ? 'yellow' : 'green';

  return <BreakdownLayout config={config} steps={steps} badge={badge} badgeColor={badgeColor} />;
}

function BreakdownLayout({
  steps, badge, badgeColor,
}: { config: TransferConfig; steps: Step[]; badge: string; badgeColor: 'green' | 'yellow' | 'purple' }) {
  const badgeStyles = {
    green:  'bg-[#14F195]/15 text-[#14F195]',
    yellow: 'bg-yellow-500/15 text-yellow-400',
    purple: 'bg-[#9945FF]/15 text-[#9945FF]',
  }[badgeColor];

  return (
    <section className="rounded-xl border border-[#2a2a2a] bg-[#111111] overflow-hidden">
      <div className="px-6 py-4 border-b border-[#2a2a2a] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#9945FF]/20 text-[#9945FF] text-sm font-bold">3</span>
          <div>
            <h2 className="text-white font-semibold text-base">Transaction Breakdown</h2>
            <p className="text-[#888] text-xs mt-0.5">What this transaction actually contains — step by step</p>
          </div>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${badgeStyles}`}>
          {badge}
        </span>
      </div>

      <div className="p-6">
        <div className="relative">
          <div className="absolute left-5 top-8 bottom-8 w-px bg-[#2a2a2a]" />
          <div className="space-y-4">
            {steps.map((step) => (
              <StepCard key={step.number} step={step} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

type StepColor = 'yellow' | 'purple' | 'green' | 'altude';

interface StepField { key: string; value: string; note?: string }
interface Step {
  number: number;
  label: string;
  color: StepColor;
  icon: React.ReactNode;
  fields: StepField[];
  pill: string;
}

function StepCard({ step }: { step: Step }) {
  const colorMap: Record<StepColor, { bg: string; text: string; border: string; iconBg: string }> = {
    yellow: { bg: 'bg-yellow-500/8',  text: 'text-yellow-400', border: 'border-yellow-500/30', iconBg: 'bg-yellow-500/20' },
    purple: { bg: 'bg-[#9945FF]/8',   text: 'text-[#9945FF]',  border: 'border-[#9945FF]/30',  iconBg: 'bg-[#9945FF]/20'  },
    green:  { bg: 'bg-[#14F195]/8',   text: 'text-[#14F195]',  border: 'border-[#14F195]/30',  iconBg: 'bg-[#14F195]/20'  },
    altude: { bg: 'bg-[#9945FF]/8',   text: 'text-[#9945FF]',  border: 'border-[#9945FF]/30',  iconBg: 'bg-[#9945FF]/20'  },
  };
  const c = colorMap[step.color];

  return (
    <div className="relative flex gap-4">
      {/* Icon circle */}
      <div className={`relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border ${c.border} ${c.iconBg} ${c.text}`}>
        {step.icon}
      </div>

      {/* Content */}
      <div className={`flex-1 rounded-lg border ${c.border} ${c.bg} px-4 py-3`}>
        <div className="flex items-center justify-between mb-2">
          <span className={`text-sm font-semibold ${c.text}`}>{step.label}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full bg-[#1a1a1a] text-[#666]`}>{step.pill}</span>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          {step.fields.map((f) => (
            <div key={f.key}>
              <span className="text-[10px] text-[#555] uppercase tracking-wider">{f.key}:</span>
              <span className="ml-1.5 font-mono text-xs text-[#aaa]">{f.value}</span>
              {f.note && <span className="ml-1.5 text-[10px] text-[#555]">({f.note})</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
