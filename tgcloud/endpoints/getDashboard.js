import { db } from 'sdk';
import { eq, sql } from 'sdk/db';
import { profiles, walletLinks, rewardLedger } from '../schema.js';

export default async function (_input, ctx) {
  const user = ctx.initData?.user;
  if (!user?.id) {
    return { ok: false, code: 'TELEGRAM_USER_REQUIRED' };
  }

  // Identity comes only from Telegram's server-verified initData.
  await db.insert(profiles).values({
    userId: user.id,
    firstName: user.first_name || 'Telegram user',
    lastName: user.last_name || null,
    username: user.username || null,
    languageCode: user.language_code || null,
  }).onConflictDoUpdate({
    target: profiles.userId,
    set: {
      firstName: user.first_name || 'Telegram user',
      lastName: user.last_name || null,
      username: user.username || null,
      languageCode: user.language_code || null,
      updatedAt: sql`(unixepoch())`,
    },
  }).run();

  const wallets = await db.select({
    address: walletLinks.address,
    network: walletLinks.network,
    verifiedAt: walletLinks.verifiedAt,
  }).from(walletLinks).where(eq(walletLinks.userId, user.id)).all();

  const pointsRow = await db.select({
    total: sql`coalesce(sum(${rewardLedger.deltaPoints}), 0)`,
  }).from(rewardLedger).where(eq(rewardLedger.userId, user.id)).get();

  return {
    ok: true,
    profile: {
      id: user.id,
      firstName: user.first_name || 'Telegram user',
      lastName: user.last_name || null,
      username: user.username || null,
      languageCode: user.language_code || null,
    },
    wallets,
    rewards: { points: Number(pointsRow?.total || 0), unit: 'DROPPY_POINTS' },
    network: 'mainnet',
    exchange: { swapsEnabled: false, reason: 'MAINNET_RELEASE_GATES_NOT_PASSED' },
  };
}
