# Solana Long-Tail Survival Radar

Which newly launched Solana pools are still alive? A live dashboard that scores
Solana DEX pools from CoinGecko onchain data — liquidity depth, real trading,
buyer breadth, and proven age — and turns the result into a shareable daily
report. Built by **DZ GNT** for the CoinGecko × Superteam **Long Tail**
hackathon, Analytics / Data & Media track.

**Live demo:** https://solana-survival-radar.dzgnt7.workers.dev/

## Run it

No build step, no dependencies. The dashboard calls `/api/pools`, a small
serverless proxy (`api/pools.js`) that injects the CoinGecko key from the
`COINGECKO_API_KEY` environment variable — the key never reaches the browser.

Deploy on Vercel (or any host with serverless functions):

```bash
vercel deploy --prod
# set COINGECKO_API_KEY in the project's environment variables
```

## How the CoinGecko API is used

Core data comes from the CoinGecko **onchain** API, Solana network:

- `GET /api/v3/onchain/networks/solana/trending_pools` (pages 1–2)
- `GET /api/v3/onchain/networks/solana/new_pools`

From each pool we use `reserve_in_usd`, `volume_usd.h24`,
`transactions.h24` (buyers/sellers), `pool_created_at`, and
`price_change_percentage.h24` to compute a 0–100 **survival score**:

| Signal | Weight | Why |
|---|---|---|
| Liquidity depth (log-scaled reserve) | 35 | Dead pools drain first |
| Trading reality (24h volume ÷ liquidity, capped) | 25 | Wash volume can't max the score |
| Buyer breadth (unique buyers vs sellers) | 20 | One whale ≠ a community |
| Proven age (log-scaled days survived) | 20 | Survival is earned over time |

The live demo runs through the server-side proxy in `api/pools.js` with a
CoinGecko Analyst key held only in the host's environment variables —
**never commit or ship a key in client code** (see `.env.example`).

## How Solana is used

Everything scored here is Solana onchain activity: DEX pools on the Solana
network (network id `solana`), their reserves, trades, and unique traders.
The long tail of Solana launches is exactly the problem: thousands of pools,
most dead within days, and no simple public "still alive?" signal. This tool
is that signal, plus a copy-ready daily report for media/community use.

## Screenshots

![Dashboard — 40 Solana pools scanned, 20 alive, 17 likely dead](screenshot-dashboard.png)

![Shareable daily report](screenshot-report.png)

## Attribution

Data by [CoinGecko API](https://www.coingecko.com/en/api). Analytics only —
not financial advice. Most long-tail tokens go to zero.
