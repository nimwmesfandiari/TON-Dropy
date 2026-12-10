import { table, integer, text, sql, index } from 'sdk/db';

// Telegram user IDs are stored as SQLite integers.
// Token amounts and transaction values are stored as decimal strings in base units.
export const profiles = table('profiles', {
  userId: integer('user_id').primaryKey(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name'),
  username: text('username'),
  languageCode: text('language_code'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

export const walletLinks = table('wallet_links', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  address: text('address').notNull(),
  network: text('network').notNull().default('mainnet'),
  verifiedAt: integer('verified_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userIdx: index('idx_wallet_links_user').on(t.userId),
  addressIdx: index('idx_wallet_links_address').on(t.address),
}));

export const rewardLedger = table('reward_ledger', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  deltaPoints: integer('delta_points').notNull(),
  reason: text('reason').notNull(),
  reference: text('reference'),
  idempotencyKey: text('idempotency_key').notNull().unique(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userIdx: index('idx_reward_ledger_user').on(t.userId),
}));

export const referrals = table('referrals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  inviterUserId: integer('inviter_user_id').notNull(),
  invitedUserId: integer('invited_user_id').notNull().unique(),
  status: text('status').notNull().default('pending'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

export const taskCompletions = table('task_completions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  taskKey: text('task_key').notNull(),
  status: text('status').notNull().default('pending'),
  rewardPoints: integer('reward_points').notNull().default(0),
  idempotencyKey: text('idempotency_key').notNull().unique(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userIdx: index('idx_task_completions_user').on(t.userId),
}));

export const swapIntents = table('swap_intents', {
  id: text('id').primaryKey(),
  userId: integer('user_id').notNull(),
  provider: text('provider').notNull(),
  inputAsset: text('input_asset').notNull(),
  outputAsset: text('output_asset').notNull(),
  inputAmountBaseUnits: text('input_amount_base_units').notNull(),
  minOutputAmountBaseUnits: text('min_output_amount_base_units').notNull(),
  quoteExpiresAt: integer('quote_expires_at').notNull(),
  status: text('status').notNull().default('quoted'),
  transactionHash: text('transaction_hash'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userIdx: index('idx_swap_intents_user').on(t.userId),
  statusIdx: index('idx_swap_intents_status').on(t.status),
}));

export const chainTransactions = table('chain_transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  transactionHash: text('transaction_hash').notNull().unique(),
  direction: text('direction').notNull(),
  assetAddress: text('asset_address').notNull(),
  amountBaseUnits: text('amount_base_units').notNull(),
  status: text('status').notNull().default('pending'),
  observedAt: integer('observed_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userIdx: index('idx_chain_transactions_user').on(t.userId),
}));
