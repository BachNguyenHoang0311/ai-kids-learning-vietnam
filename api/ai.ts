// Vercel serverless function — the ONLY place `AI_API_KEY` is ever read (Phase 10, item 24).
// OPTIONAL and OFF by default (paid API). Double opt-in: it only answers when the deployment
// sets CLOUD_AI_ENABLED=true AND AI_API_KEY; the frontend only calls it when built with
// VITE_FEATURE_CLOUD_AI=true and a parent enables it. The frontend calls this route via
// CloudAIProvider (src/services/ai/CloudAIProvider.ts); this function is the thing that actually talks to
// the AI provider, and it only ever receives an aggregated `LearningSnapshot` — never raw,
// timestamped activity data (item 53: AI Data Privacy).
//
// Typed loosely (no @vercel/node dependency) to avoid coupling the whole project to one
// deployment platform's SDK — see item 25, AIProvider architecture.

interface LearningSnapshot {
  activeDays: number;
  starsThisWeek: number;
  favoriteSubject: string | null;
  bySubject: Record<string, number>;
}

interface AiRequestBody {
  task: 'insight' | 'suggestion' | 'question';
  snapshot: LearningSnapshot;
  question?: string;
}

function buildPrompt(body: AiRequestBody): string {
  const { task, snapshot, question } = body;
  const context = `Aggregated weekly summary for a young child's learning app (AI Kids Learning Vietnam):
- Active days this week: ${snapshot.activeDays}
- Stars earned this week: ${snapshot.starsThisWeek}
- Favorite subject: ${snapshot.favoriteSubject ?? 'none yet'}
- Activities completed by subject: ${JSON.stringify(snapshot.bySubject)}`;

  const rules =
    'You are a warm, brief assistant for a PARENT, not the child. Reply in 1-2 short sentences. ' +
    'Never ask for personal information. Never suggest external communication, ads, or unsafe content. ' +
    'Do not replace a parent or teacher\'s judgment.';

  if (task === 'insight') {
    return `${rules}\n${context}\nWrite one encouraging, specific sentence for the parent about this week's learning.`;
  }
  if (task === 'suggestion') {
    return `${rules}\n${context}\nSuggest one simple next activity the parent could try with their child, in one sentence.`;
  }
  return `${rules}\n${context}\nParent's question: "${question ?? ''}"\nAnswer briefly using only the summary above.`;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  // Off unless the deployment explicitly opts in — a stray key alone must never incur cost.
  if (process.env.CLOUD_AI_ENABLED !== 'true') {
    return new Response(JSON.stringify({ error: 'Cloud AI is disabled on this deployment.' }), { status: 404 });
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'AI is not configured on this deployment.' }), { status: 503 });
  }

  let body: AiRequestBody;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body' }), { status: 400 });
  }

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 200,
        messages: [{ role: 'user', content: buildPrompt(body) }],
      }),
    });

    if (!upstream.ok) {
      return new Response(JSON.stringify({ error: 'AI provider error' }), { status: 502 });
    }

    const data = await upstream.json();
    const text: string = data?.content?.find((c: { type: string }) => c.type === 'text')?.text ?? '';
    if (!text) return new Response(JSON.stringify({ error: 'Empty AI response' }), { status: 502 });

    return new Response(JSON.stringify({ text }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch {
    return new Response(JSON.stringify({ error: 'AI request failed' }), { status: 502 });
  }
}

export const config = { runtime: 'edge' };
