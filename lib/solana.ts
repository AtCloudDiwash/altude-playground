import { Connection, PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddress } from '@solana/spl-token';
import { SOLANA_RPC_URL } from './constants';

export function getConnection(): Connection {
  return new Connection(SOLANA_RPC_URL, 'confirmed');
}

export function isValidPublicKey(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}

export async function fetchSolBalance(walletAddress: string): Promise<number> {
  const connection = getConnection();
  const lamports = await connection.getBalance(new PublicKey(walletAddress));
  return lamports / 1e9; 
}

export async function checkTokenAccountExists(
  walletAddress: string,
  mintAddress: string,
): Promise<{ exists: boolean; address: string }> {
  const connection = getConnection();
  const ata = await getAssociatedTokenAddress(
    new PublicKey(mintAddress),
    new PublicKey(walletAddress),
  );
  const info = await connection.getAccountInfo(ata);
  return { exists: info !== null, address: ata.toString() };
}

export function shortAddress(address: string): string {
  if (address.length < 10) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function formatBalance(rawAmount: number, decimals: number): string {
  const amount = rawAmount / Math.pow(10, decimals);
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  });
}

export function formatBlockTime(blockTime: number | null | undefined): string {
  if (!blockTime) return '—';
  return new Date(blockTime * 1000).toLocaleString();
}
