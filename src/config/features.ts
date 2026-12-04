/**
 * Build-time feature flags. Read from Vite env vars (`VITE_FEATURE_*`) so a deployment can
 * turn a feature on without a code change. Every flag defaults to OFF: the default build is
 * the free, fully-offline product (no API key, no paid service, no data leaves the device).
 */
function flag(value: string | undefined): boolean {
  return value === 'true' || value === '1';
}

export const FEATURES = {
  /** Legacy Hindi subject + India explore category, inherited from the upstream project.
   * Code is kept for reuse; hidden from the UI unless explicitly enabled. */
  legacyHindi: flag(import.meta.env.VITE_FEATURE_LEGACY_HINDI),
  /** Optional cloud AI assistant for parents (calls /api/ai, which needs a paid API key).
   * When off, the parent-facing toggle is hidden and no network AI call can ever happen. */
  cloudAI: flag(import.meta.env.VITE_FEATURE_CLOUD_AI),
} as const;
