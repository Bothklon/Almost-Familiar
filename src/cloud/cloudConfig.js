/**
 * Supabase Cloud Save Configuration (Almost Familiar — Bothklon-cloud)
 * Uses Supabase public Publishable Key (sb_publishable_...) sent only via the `apikey` header.
 * Shares the `bothklon_auth_v1` account session with Nosy Landlord while isolating saves via `gameId`.
 */

export const CLOUD_CONFIG = Object.freeze({
  url: 'https://pmnhkdflyivygleiqvxq.supabase.co',
  publishableKey: 'sb_publishable_QcqtioAg5jk9_xVClMu2mg_-M0E1HSL',
  gameId: 'almost-familiar',
  appVersion: '1.1.0',
  maxSaveChars: 600000,
});
