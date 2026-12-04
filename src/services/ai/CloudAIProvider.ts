import type { AIInsight, LearningSnapshot } from '../../types';
import type { AIProvider } from './AIProvider';

/**
 * Calls our own serverless function at `/api/ai` — never a third-party AI API directly from
 * the browser (Phase 10, item 24: no API key ever ships in frontend code). The serverless
 * function is the only place `AI_API_KEY` is read, from a Vercel environment variable.
 */
export class CloudAIProvider implements AIProvider {
  private async call(task: 'insight' | 'suggestion' | 'question', snapshot: LearningSnapshot, question?: string): Promise<AIInsight> {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, snapshot, question }),
    });
    if (!res.ok) throw new Error(`AI request failed (${res.status})`);
    const data = (await res.json()) as { text: string };
    if (!data.text) throw new Error('AI response missing text');
    return { id: `remote-${Date.now()}`, offline: false, text: data.text };
  }

  generateParentInsight(snapshot: LearningSnapshot) {
    return this.call('insight', snapshot);
  }

  suggestActivity(snapshot: LearningSnapshot) {
    return this.call('suggestion', snapshot);
  }

  answerParentQuestion(question: string, snapshot: LearningSnapshot) {
    return this.call('question', snapshot, question);
  }
}
