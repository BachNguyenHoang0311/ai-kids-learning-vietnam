import type { AIInsight, LearningSnapshot } from '../../types';

/**
 * Phase 10 — AI provider abstraction (item 25). The rest of the app only ever talks to
 * this interface, never to a specific vendor, so the underlying provider can change later
 * without touching any UI code. Every method takes an already-aggregated `LearningSnapshot`
 * — never raw, timestamped activity — so a remote implementation can only ever see the
 * minimum information necessary (Phase 10, item 53: AI Data Privacy).
 *
 * Implementations:
 *  - OfflineProvider  — default; rule-based, no network, no cost.
 *  - CloudAIProvider  — optional; calls /api/ai (paid key). Requires VITE_FEATURE_CLOUD_AI=true
 *                       at build time AND a parent enabling it in Parent Zone → Settings.
 *  - LocalAIProvider  — future; Ollama / OpenAI-compatible self-hosted endpoint (stub only).
 */
export interface AIProvider {
  generateParentInsight(snapshot: LearningSnapshot): Promise<AIInsight>;
  suggestActivity(snapshot: LearningSnapshot): Promise<AIInsight>;
  answerParentQuestion(question: string, snapshot: LearningSnapshot): Promise<AIInsight>;
}
