/**
 * New signups follow the LevelUp account of Black Pater: while LevelUp has the
 * account suspended (HQ > Clients > Suspend), no new payment page is opened.
 * The server asks LevelUp (site_signups_open, authenticated by LEVELUP_SITE_KEY)
 * right before creating a Checkout Session for a new signup. Members who
 * already paid are not concerned: renewals go through the member space.
 *
 * Only an explicit "closed" answer closes signups. If LevelUp cannot be
 * reached, or the site key is not set, signups stay open as before, so an
 * outage at LevelUp never stops sales.
 */
import { LEVELUP_SUPABASE_URL, getLevelUpConfig } from './levelup.js';

/** { open: boolean }. Never throws. */
export async function signupsOpen(deps = {}) {
  const fetchImpl = deps.fetch || ((...a) => globalThis.fetch(...a));
  const cfg = (deps.getConfig || getLevelUpConfig)();
  if (!cfg.siteKey) return { open: true };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), deps.timeoutMs ?? 4000);
  try {
    const res = await fetchImpl(`${LEVELUP_SUPABASE_URL}/rest/v1/rpc/site_signups_open`, {
      method: 'POST',
      headers: { apikey: cfg.publishableKey, Authorization: `Bearer ${cfg.publishableKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_key: cfg.siteKey }),
      signal: controller.signal
    });
    const body = await res.json().catch(() => null);
    if (res.ok && body && body.open === false) return { open: false };
    return { open: true };
  } catch {
    return { open: true };
  } finally {
    clearTimeout(timer);
  }
}
