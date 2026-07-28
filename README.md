# ⚡ Voltara — EV Charge Community

A community-driven platform for EV charging station data: users report new stations, update prices, and share live status. Contributions are recorded on the Stellar testnet via a Soroban smart contract, with a points system planned as the foundation for a future reward mechanism.

## Stellar Level 2 Submission — Multi-wallet & Smart Contract Integration

### What this app does
- Connects to Stellar wallets (Freighter, Albedo, xBull, etc.) via StellarWalletsKit
- Lets users submit EV charging station updates (name, price, status)
- Calls a deployed Soroban smart contract to record the update and award points on-chain
- Shows real-time transaction status (pending / success / fail)
- Handles 3 distinct error types

### Deployed Contract
- **Network:** Stellar Testnet
- **Contract ID:** `CDNN7FHT4AJJOMYBL7SJIIOZ7DM7ESLBTINQ4WCOM5DLREZFS7ZIMRJ6`
- **Deploy transaction:** https://stellar.expert/explorer/testnet/tx/fd17a9a0524b0d0acd8c3d135769d7c5916a9bb42cb48e1109320b98afbfe159

### Verified Contract Call
- **Function called:** `add_station`
- **Transaction hash:** `d3312c7ad1e4b355fee9505fe58d566a8e77eb834085068c9e73b744e47f6c37`
- **Explorer link:** https://stellar.expert/explorer/testnet/tx/d3312c7ad1e4b355fee9505fe58d566a8e77eb834085068c9e73b744e47f6c37

### Error Handling (3 types)
| Error Type | When it triggers | Status |
|---|---|---|
| `WALLET_NOT_FOUND` | User submits without a connected wallet | ✅ Tested live |
| `REJECTED` | User cancels the signing request in their wallet | ✅ Tested live |
| `INSUFFICIENT_BALANCE` | Not enough testnet XLM to cover the fee | ✅ Implemented in `contractService.ts`, not triggered live (test wallet funded via Friendbot) |

### Screenshots

**Successful transaction (confirmed on-chain):**
![Successful transaction](src/screenshots/success.png)

**Rejected transaction (user cancels signing):**
![Rejected transaction](src/screenshots/rejected.png)

**Wallet not connected error:**
![Wallet not connected](src/screenshots/wallet-not-connected.png)

**Mobile responsive UI:**
![Mobile responsive](src/screenshots/mobile-responsive.png)

## Tech Stack
- React + TypeScript + Vite
- `@creit.tech/stellar-wallets-kit` — multi-wallet connection
- `@stellar/stellar-sdk` — building & submitting Soroban transactions
- Soroban smart contract (Rust)

## Setup Instructions

### Prerequisites
- Node.js
- Rust + `stellar-cli` (only needed if you want to redeploy the contract)

### Run the frontend
\`\`\`bash
git clone https://github.com/Nisakaracaa/risein-stellar-wallet.git
cd risein-stellar-wallet
npm install
npm run dev
\`\`\`
Open the local URL shown in the terminal (e.g. `http://localhost:5173`).

### Rebuild / redeploy the contract (optional)
\`\`\`bash
cd contracts/voltara
stellar contract build
stellar contract deploy \
  --wasm target/wasm32v1-none/release/voltara.wasm \
  --source alice \
  --network testnet
\`\`\`

## Live Demo
[OPSİYONEL — Vercel/Netlify'a deploy edersen linkini buraya ekle]

---
Built as part of the RiseIn Stellar Bootcamp — Level 2 submission.