import { TokenSymbol } from '@/lib/constants';

export interface WalletData {
  address: string;
  usdcBalance: number | null;
  kinBalance: number | null;
  history: import('@/lib/altude').HistoryItem[];
}

export interface TransferConfig {
  fromWallet: string;
  recipientWallet: string;
  amount: string;
  token: TokenSymbol;
  needsAccountCreation: boolean;
  recipientTokenAccount: string;
}

export type { TokenSymbol };
