export const ALTUDE_BASE_URL =
  process.env.NEXT_PUBLIC_ALTUDE_BASE_URL || 'https://api.altude.so';

export const ALTUDE_API_KEY =
  process.env.NEXT_PUBLIC_ALTUDE_API_KEY || '';

export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com';

export const USDC_MINT =
  process.env.NEXT_PUBLIC_USDC_MINT ||
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

export const KIN_MINT =
  process.env.NEXT_PUBLIC_KIN_MINT ||
  'kinXdEcpDQeHPEuQnqmUgtYykqKTVZek2pqhdMkdndc';

export const TOKEN_CONFIG = {
  SOL:  { mint: '',        decimals: 9, symbol: 'SOL',  name: 'Solana'   },
  USDC: { mint: USDC_MINT, decimals: 6, symbol: 'USDC', name: 'USD Coin' },
  KIN:  { mint: KIN_MINT,  decimals: 5, symbol: 'KIN',  name: 'Kin'      },
} as const;

export type TokenSymbol = keyof typeof TOKEN_CONFIG;
