import type { AIInsight, LearningSnapshot } from '../../types';
import type { AIProvider } from './AIProvider';

/**
 * Placeholder for a future self-hosted provider: Ollama or any OpenAI-compatible endpoint
 * running on the family's or school's own machine (no per-call cost).
 *
 * NOT IMPLEMENTED in the MVP. Every method rejects, so AIContext silently falls back to
 * OfflineProvider. To implement: POST `${baseUrl}/v1/chat/completions` with the aggregated
 * snapshot only (never the child's name, raw history or voice).
 */
export interface LocalAIConfig {
  baseUrl: string;
  model: string;
}

export class LocalAIProvider implements AIProvider {
  constructor(readonly config: LocalAIConfig) {}

  private notImplemented(): Promise<AIInsight> {
    return Promise.reject(new Error('LocalAIProvider is not implemented in this version'));
  }

  generateParentInsight(_snapshot: LearningSnapshot) {
    return this.notImplemented();
  }

  suggestActivity(_snapshot: LearningSnapshot) {
    return this.notImplemented();
  }

  answerParentQuestion(_question: string, _snapshot: LearningSnapshot) {
    return this.notImplemented();
  }
}
