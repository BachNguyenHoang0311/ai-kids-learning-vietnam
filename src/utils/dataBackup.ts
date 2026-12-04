import type {
  AchievementsState,
  ActivityLogEntry,
  GalleryEntry,
  ChildProfile,
  ProgressState,
  RewardsState,
  SessionState,
} from '../types';

/**
 * Phase 9, item 17 — the shape of an exported backup. Deliberately excludes:
 *  - `AppSettings.parentPinHash` (never exported, even hashed)
 *  - anything from <never_store>-style categories — this app never collects any of that
 * `schemaVersion` lets a future import validate/migrate older backups instead of blindly
 * trusting whatever JSON shape shows up.
 */
export interface BackupData {
  schemaVersion: 1;
  exportedAt: string;
  profile: ChildProfile;
  progress: ProgressState;
  rewards: Pick<RewardsState, 'stars' | 'visitedAreas' | 'history'>;
  achievements: AchievementsState;
  activityLog: ActivityLogEntry[];
  gallery: GalleryEntry[];
  session: SessionState;
}

export function downloadJson(data: BackupData, filename = 'ai-kids-learning-vietnam-backup.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  triggerDownload(blob, filename);
}

/** A flat, spreadsheet-friendly export of the activity log (item 17's optional CSV). */
export function downloadCsv(entries: ActivityLogEntry[], filename = 'ai-kids-learning-vietnam-activity.csv') {
  const header = ['Hoạt động', 'Môn/Khu vực', 'Thời gian', 'Loại', 'Ngôi sao'];
  const rows = entries.map((e) => [
    csvEscape(e.label),
    csvEscape(e.subject ?? e.area ?? ''),
    e.timestamp,
    e.kind,
    String(e.stars ?? ''),
  ]);
  const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  triggerDownload(blob, filename);
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Never blindly trust imported JSON (item 18) — a minimal but real structural check before
 * anything is applied to the app's state. */
export function validateBackup(raw: unknown): raw is BackupData {
  if (!raw || typeof raw !== 'object') return false;
  const b = raw as Partial<BackupData>;
  return (
    b.schemaVersion === 1 &&
    typeof b.profile === 'object' &&
    typeof b.progress === 'object' &&
    typeof b.rewards === 'object' &&
    Array.isArray(b.activityLog) &&
    Array.isArray(b.gallery)
  );
}
