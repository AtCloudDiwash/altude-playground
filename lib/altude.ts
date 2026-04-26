import { ALTUDE_BASE_URL, ALTUDE_API_KEY } from './constants';

function headers() {
  return {
    'Content-Type': 'application/json',
    'X-API-Key': ALTUDE_API_KEY,
  };
}

function friendlyError(status: number, body: string): string {
  if (status === 401 || status === 403) return 'Invalid or missing Altude API key.';
  if (status === 404) return 'Account not found.';
  if (status === 429) return 'Rate limit exceeded — try again in a moment.';
  if (status >= 500) return 'Altude API is temporarily unavailable.';
  return `API error (${status}): ${body.slice(0, 120)}`;
}

// Returns raw balance units (divide by 10^decimals for human-readable)
export async function fetchBalance(
  accountAddress: string,
  mintAddress: string,
): Promise<number> {
  const res = await fetch(`${ALTUDE_BASE_URL}/api/Account/balance`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ accountAddress, mintAddress }),
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(friendlyError(res.status, text));
  }

  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return 0; }

  if (typeof parsed === 'number') return parsed;
  if (typeof parsed === 'object' && parsed !== null) {
    const obj = parsed as Record<string, unknown>;
    const val = obj.balance ?? obj.amount ?? obj.value ?? obj.tokenAmount ?? 0;
    return typeof val === 'number' ? val : Number(val) || 0;
  }
  return 0;
}

export interface HistoryItem {
  signature: string;
  blockTime?: number | null;
  status?: string;
  type?: string;
  err?: unknown;
}

export async function fetchHistory(accountAddress: string): Promise<HistoryItem[]> {
  const res = await fetch(`${ALTUDE_BASE_URL}/api/Account/history`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ accountAddress }),
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(friendlyError(res.status, text));
  }

  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return []; }

  if (Array.isArray(parsed)) return parsed as HistoryItem[];

  if (typeof parsed === 'object' && parsed !== null) {
    const obj = parsed as Record<string, unknown>;
    const arr = obj.transactions ?? obj.history ?? obj.data ?? obj.items ?? [];
    return Array.isArray(arr) ? (arr as HistoryItem[]) : [];
  }

  return [];
}
