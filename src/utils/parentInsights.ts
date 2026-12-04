import type { ActivityLogEntry, ProgressState, RewardLogEntry, Subject } from '../types';

const SUBJECT_LABEL: Record<Subject, string> = {
  vietnamese: 'Tiếng Việt',
  english: 'Tiếng Anh',
  hindi: 'Tiếng Hindi',
  maths: 'Toán',
  logic: 'Tư duy',
  writing: 'Luyện viết',
  art: 'Vẽ',
  music: 'Âm nhạc',
  games: 'Trò chơi',
  explore: 'Khám phá',
};

const SUBJECT_EMOJI: Record<Subject, string> = {
  vietnamese: '📖',
  english: '🔤',
  hindi: '🇮🇳',
  maths: '🔢',
  logic: '🧠',
  writing: '✍️',
  art: '🎨',
  music: '🎵',
  games: '🎮',
  explore: '🌍',
};

export function subjectLabel(subject: Subject) {
  return SUBJECT_LABEL[subject];
}

export function subjectEmoji(subject: Subject) {
  return SUBJECT_EMOJI[subject];
}

function isWithinDays(iso: string, days: number): boolean {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - (days - 1));
  cutoff.setHours(0, 0, 0, 0);
  return new Date(iso) >= cutoff;
}

/** Deterministic, rule-based weekly counts (Phase 9, item 9) — every number comes straight
 * from the real activity log and reward history, nothing here is invented. */
export function buildWeeklySummary(log: ActivityLogEntry[], rewardHistory: RewardLogEntry[]) {
  const recentLog = log.filter((e) => isWithinDays(e.timestamp, 7));
  const recentRewards = rewardHistory.filter((r) => isWithinDays(r.timestamp, 7));

  const gamesCount = recentLog.filter((e) => e.subject === 'games').length;
  const learningCount = recentLog.filter(
    (e) => e.subject && !['games', 'art', 'music', 'explore'].includes(e.subject)
  ).length;
  const artCount = recentLog.filter((e) => e.subject === 'art' || e.subject === 'music').length;
  const discoveries = recentLog.filter((e) => e.kind === 'discovery').length;
  const starsThisWeek = recentRewards.reduce((sum, r) => sum + r.amount, 0);
  const activeDays = new Set(recentLog.map((e) => e.timestamp.slice(0, 10))).size;

  return { gamesCount, learningCount, artCount, discoveries, starsThisWeek, activeDays };
}

/** Simple, deterministic insight sentences (Phase 9, item 10) — no AI involved. Built from
 * counts in the last 7 days of the activity log. */
export function buildInsights(log: ActivityLogEntry[]): string[] {
  const recent = log.filter((e) => isWithinDays(e.timestamp, 7) && e.subject);
  const counts = new Map<Subject, number>();
  for (const entry of recent) {
    if (!entry.subject) continue;
    counts.set(entry.subject, (counts.get(entry.subject) ?? 0) + 1);
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const insights: string[] = [];

  for (const [subject, count] of sorted.slice(0, 3)) {
    if (count < 2) continue;
    if (subject === 'maths') insights.push(`Tuần này bé học Toán ${count} lần.`);
    else if (subject === 'art') insights.push(`Tuần này bé thích vẽ và tô màu (${count} lần).`);
    else if (subject === 'explore') insights.push(`Tuần này bé khám phá điều mới ${count} lần.`);
    else insights.push(`Tuần này bé học/chơi ${subjectLabel(subject)} ${count} lần.`);
  }

  if (insights.length === 0 && recent.length > 0) {
    insights.push('Tuần này bé đã thử nhiều hoạt động khác nhau.');
  }
  return insights;
}

/** Favorites by play frequency + recency (Phase 9, item 11) — counts, not sensitive inferences. */
export function buildFavorites(log: ActivityLogEntry[], limit = 3): { label: string; emoji: string; count: number }[] {
  const counts = new Map<string, { count: number; subject?: Subject; lastSeen: string }>();
  for (const entry of log) {
    const key = entry.label;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
      if (entry.timestamp > existing.lastSeen) existing.lastSeen = entry.timestamp;
    } else {
      counts.set(key, { count: 1, subject: entry.subject, lastSeen: entry.timestamp });
    }
  }

  return [...counts.entries()]
    .filter(([, v]) => v.count >= 2)
    .sort((a, b) => b[1].count - a[1].count || (a[1].lastSeen < b[1].lastSeen ? 1 : -1))
    .slice(0, limit)
    .map(([label, v]) => ({ label, emoji: v.subject ? subjectEmoji(v.subject) : '⭐', count: v.count }));
}

export function progressPercent(subjectState: ProgressState[Subject]): number {
  // A simple, honest measure: activities completed, capped for a readable bar. Never faked.
  return Math.max(0, Math.min(100, Math.round((subjectState.activitiesCompleted / 12) * 100)));
}
