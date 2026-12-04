import { Card } from '../ui/Card';
import { EmptyState } from '../ui/Feedback';
import { useActivityLog } from '../../context/ActivityLogContext';
import { subjectEmoji } from '../../utils/parentInsights';
import type { ActivityLogEntry } from '../../types';

function dayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (sameDay(date, today)) return 'Hôm nay';
  if (sameDay(date, yesterday)) return 'Hôm qua';
  return date.toLocaleDateString('vi-VN', { weekday: 'long', month: 'short', day: 'numeric' });
}

function kindLabel(entry: ActivityLogEntry): string {
  switch (entry.kind) {
    case 'completed':
      return 'Hoàn thành';
    case 'visited':
      return 'Ghé thăm';
    case 'discovery':
      return 'Khám phá';
    default:
      return 'Đã chơi';
  }
}

export default function ActivityTab() {
  const { entries } = useActivityLog();

  if (entries.length === 0) {
    return (
      <Card>
        <EmptyState emoji="📅" title="Chưa có hoạt động" description="Các hoạt động bé hoàn thành sẽ hiện ở đây." />
      </Card>
    );
  }

  const groups = new Map<string, ActivityLogEntry[]>();
  for (const entry of entries) {
    const key = dayLabel(entry.timestamp);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(entry);
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">📅 Lịch sử hoạt động</h3>
      {[...groups.entries()].map(([day, dayEntries]) => (
        <Card key={day}>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-400 dark:text-stone-500">{day}</p>
          <ul className="flex flex-col divide-y divide-stone-100 dark:divide-slate-700">
            {dayEntries.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg" aria-hidden="true">
                    {entry.subject ? subjectEmoji(entry.subject) : '✨'}
                  </span>
                  <div>
                    <p className="font-body font-semibold text-stone-700 dark:text-stone-100">{entry.label}</p>
                    <p className="text-xs text-stone-400 dark:text-stone-500">
                      {new Date(entry.timestamp).toLocaleTimeString('vi-VN', { hour: 'numeric', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600 dark:bg-slate-700 dark:text-emerald-300">
                  {kindLabel(entry)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
