# TON DROPPY — Hybrid Exchange Architecture

## Product direction
TON DROPPY is a Telegram Mini App with a non-custodial on-chain swap experience and a separately accounted internal rewards/points system.

Target chain: TON Mainnet.
Deployment target: Telegram Serverless (BotFather).
Release policy: build and validate in isolated/test conditions first; Mainnet is the intended production network, but real-value features remain disabled until security, operational, and legal gates pass.

## Current repository baseline
The repository currently contains only `Wallet.Html`, a prototype page. It has a hard-coded sample balance, browser-local storage, a legacy TON Connect manifest URL, and a withdrawal UI that sends a Telegram bot message. It is not a production wallet, ledger, exchange, or verified withdrawal system. Do not treat the displayed balance as real funds.

## Target architecture

### 1. Telegram Mini App frontend
- Mobile-first React + TypeScript + Vite application.
- Telegram WebApp SDK for lifecycle, theme, viewport, and Serverless endpoint calls.
- TON Connect UI for user-approved wallet connection and transaction requests.
- Screens: Home, Wallet, Exchange, Rewards/Tasks, Friends/Referrals, Activity, Profile, and Admin.
- No private keys, seed phrases, bot tokens, DEX secrets, or privileged credentials in frontend assets.

### 2. Telegram Serverless backend
Use Telegram Serverless endpoints as the authenticated application API. Endpoints must rely on the platform-verified `ctx.initData` identity; never trust a user ID supplied by the browser.
- Profile and account bootstrap
- Wallet address linking (address only; never custody keys)
- Portfolio and transaction indexing/cache
- Token allowlist and market quote proxy
- Swap quote preparation and transaction intent validation
- Rewards, tasks, referrals, and leaderboard
- Activity/audit log
- Admin-only operations with explicit role checks

Use handlers only for bot updates and tasks only for deferred/retryable work. Keep external provider calls behind server-side modules and validate all returned data.

### 3. Data model
Initial logical tables:
- users: Telegram user ID, display profile fields, created/updated timestamps
- wallet_links: user ID, TON address, network, verified timestamp
- reward_accounts: user ID, points balance, version
- reward_ledger: immutable points credits/debits, reason, reference, timestamp
- referrals: inviter, invitee, attribution timestamp, qualification state
- tasks and task_completions: task definition, eligibility, completion, reward reference
- swap_intents: user, provider, quote ID, input/output asset, amounts, expiry, status
- chain_transactions: normalized transaction hash, user, direction, asset, amount, confirmations/finality state
- admin_roles: Telegram user ID, role, granted-by, timestamp
- audit_events: actor, action, target, metadata, timestamp

Use integer base units for all asset amounts. Never use floating-point numbers for balances or monetary calculations. Reward ledger entries are append-only; corrections use compensating entries.

### 4. Non-custodial exchange
- Integrate an established TON DEX liquidity aggregator/provider rather than implementing a new AMM or custody system in v1.
- Fetch quotes server-side where possible; enforce token allowlists, quote expiry, min-received/slippage bounds, and provider response validation.
- Present the transaction for the connected wallet to sign through TON Connect.
- The backend records a pending intent, then reconciles the resulting on-chain transaction independently.
- A successful wallet prompt is not proof of settlement. Mark a swap complete only after verifying the transaction on TON and matching expected wallet, assets, amounts, and intent.
- Never ask users to send funds to an address controlled by the app as part of the non-custodial flow.

### 5. Internal rewards economy
- DROPPY Points are an off-chain loyalty/reward unit, not TON, not a Jetton, and not withdrawable unless a separately reviewed token/settlement design is implemented.
- Points are not exchangeable for crypto in the initial release.
- Every points change must have an immutable ledger entry and idempotency key.
- Referral and task rewards require server-side eligibility checks and anti-abuse limits.

### 6. Market data
- Display market prices as indicative data with source and last-updated time.
- Do not imply that a displayed price is an executable quote.
- Use provider quotes for swaps; quote expiry and price impact must be visible.
- Never rely on client-submitted price, token decimals, or exchange rate.

## Mainnet release gates
Mainnet is the target network, not permission to skip validation. Before enabling real-value swaps:
1. Validate Telegram identity and all authorization paths.
2. Test transaction parsing and reconciliation against known TON transactions.
3. Verify token master addresses and decimals against trusted sources.
4. Test expired quotes, replay, duplicate callbacks, partial failures, and provider outages.
5. Perform independent security review of endpoints and transaction construction.
6. Confirm applicable legal, sanctions, consumer-protection, and licensing requirements for the operator and user jurisdictions.
7. Add monitoring, incident response, and an emergency feature-disable switch.

## Delivery sequence
1. Repository cleanup and architecture foundation.
2. Telegram Serverless scaffold and authenticated profile endpoint.
3. Database schema and append-only rewards ledger.
4. Mini App shell and navigation.
5. TON Connect wallet linking and read-only portfolio.
6. Market data and token allowlist.
7. DEX quote flow and wallet-approved swap on isolated test conditions.
8. Transaction reconciliation and activity history.
9. Tasks, referrals, leaderboard, and admin tools.
10. Security review and controlled Mainnet enablement.

## Explicit non-goals for v1
- Custodial wallet or pooled user funds
- Storing private keys or seed phrases
- Internal order-book exchange matching user deposits
- Promising a fixed conversion value for points
- Minting or marketing a DROPPY token before tokenomics, contracts, audits, and legal review
