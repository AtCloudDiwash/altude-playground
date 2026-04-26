# Altude Playground

An interactive developer tool for understanding how to structure Solana transactions using the [Altude Gas Station API](https://altude.so) — the service that sponsors gas fees so users never need SOL to transact.

## Why this exists

The biggest friction for developers integrating Altude is not knowing how to structure transactions — especially the "create token account + send" pattern. This playground makes the mental model visual and interactive, generating copy-paste ready TypeScript for their exact situation.

## What it does

1. **Wallet Inspector** — paste any Solana wallet address to see USDC and KIN balances (via Altude balance API) and recent transaction history
2. **Transfer Simulator** — enter a recipient address and amount; the app auto-detects whether the recipient has a token account
3. **Transaction Breakdown** — step-by-step visual of every instruction in the transaction
4. **Code Generator** — copy-paste TypeScript tailored to your exact addresses and scenario

## Running locally

```bash
git clone <repo>
cd altude-playground
npm install
```

Copy the env file and add your Altude API key:

```bash
cp .env.local.example .env.local
# edit .env.local and set NEXT_PUBLIC_ALTUDE_API_KEY
```

```bash
npm run dev
# open http://localhost:3000
```

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_ALTUDE_API_KEY` | Your Altude API key (get one at [altude.so](https://altude.so)) |
| `NEXT_PUBLIC_ALTUDE_BASE_URL` | Altude API base URL (default: `https://api.altude.so`) |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Solana RPC (default: devnet `https://api.devnet.solana.com`) |
| `NEXT_PUBLIC_USDC_MINT` | USDC mint address |
| `NEXT_PUBLIC_KIN_MINT` | KIN mint address |

> **Security note**: `NEXT_PUBLIC_` variables are exposed in the browser bundle. For production, move API calls to Next.js API routes and keep the key server-side only.

## Deploying to Vercel

```bash
npx vercel
```

Add the environment variables in the Vercel dashboard under Project → Settings → Environment Variables.

## How Altude endpoints are used

| Endpoint | Used for |
|---|---|
| `POST /api/Account/balance` | USDC and KIN balance lookup (called twice per wallet) |
| `POST /api/Account/history` | Transaction history for a wallet |
| `POST /api/Transaction/send` | Shown in generated code — broadcasts a signed transaction gaslessly |
| `POST /api/Transaction/sendbatch` | Available for batch sends (not demoed here) |

All requests include `X-API-Key: YOUR_KEY` header.

## Links

- [Altude Docs](https://docs.altude.so)
- [API Reference](https://docs.altude.so/api-reference/introduction)
- [Solana Explorer (devnet)](https://explorer.solana.com/?cluster=devnet)
