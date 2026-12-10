# TON DROPPY — Security and Release Policy

## Current status
The existing `Wallet.Html` is a prototype only. Its displayed TON balance is hard-coded and must never be presented as a real balance. Its withdrawal button does not perform a verified blockchain withdrawal. Browser local storage is not an authoritative ledger.

## Non-negotiable safeguards
- Never collect or store wallet seed phrases or private keys.
- Never trust Telegram user IDs, wallet addresses, balances, token decimals, quotes, or transaction status submitted by the frontend without server-side validation.
- Derive the Telegram user identity only from Telegram Serverless verified context (`ctx.initData`).
- Keep admin authorization server-side and deny by default.
- Use integer base units (bigint/string-safe handling) for token amounts; do not use JavaScript floating-point arithmetic for money.
- Make reward credits/debits append-only and idempotent.
- Treat wallet connection and transaction submission as separate from on-chain settlement.
- Verify chain transactions independently before updating status or balances.
- Do not expose provider secrets or privileged credentials in Mini App files.
- Keep an auditable event trail for admin and financial actions.

## Mainnet policy
Mainnet is the intended destination. Real-value swaps, withdrawals, token claims, and any custody-like feature must remain disabled until test coverage, transaction reconciliation, security review, monitoring, incident response, and applicable legal review are complete.

## User-facing transparency
- Clearly distinguish TON on-chain assets from DROPPY Points.
- Show price source, quote expiry, estimated network fees, slippage, and minimum received before a swap.
- Clearly disclose when market prices are indicative.
- Never label a pending transaction as completed.
- Provide transaction hashes and links to a TON explorer when available.

## Operational controls
- Feature flags for swaps, rewards, referrals, and admin actions.
- Emergency pause for all transaction-related actions.
- Rate limits and abuse detection for tasks and referrals.
- Idempotency keys for all state-changing operations.
- Backups and tested recovery procedures for database state.
