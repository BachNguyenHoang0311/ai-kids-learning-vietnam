import { Clock } from 'lucide-react';
import { Card } from '../ui/Card';
import { useRewards } from '../../context/RewardsContext';
import { useProgress } from '../../context/ProgressContext';
import { useActivityLog } from '../../context/ActivityLogContext';
import { useSession } from '../../context/SessionContext';
import { buildFavorites, buildInsights, buildWeeklySummary } from '../../utils/parentInsights';

function StatCard({ emoji, label, value }: { emoji: string; label: string; value: string | number }) {
  return (
    <Card className="flex flex-col items-center gap-1 text-center">
      <span className="text-2xl" aria-hidden="true">
        {emoji}
      </span>
      <span className="font-heading text-2xl font-extrabold text-stone-700 dark:text-stone-100">{value}</span>
      <span className="text-xs font-semibold text-stone-500 dark:text-stone-300">{label}</span>
    </Card>
  );
}

export default function DashboardTab() {
  const { stars, history } = useRewards();
  const { progress } = useProgress();
  const { entries } = useActivityLog();
  const { todayMinutes, last7DaysMinutes } = useSession();

  const gamesPlayed = progress.games.activitiesCompleted;
  const learningActivities =
    progress.vietnamese.activitiesCompleted +
    progress.english.activitiesCompleted +
    progress.hindi.activitiesCompleted +
    progress.maths.activitiesCompleted +
    progress.logic.activitiesCompleted +
    progress.writing.activitiesCompleted;
  const creativeActivities = progress.art.activitiesCompleted + progress.music.activitiesCompleted;
  const discoveries = progress.explore.activitiesCompleted;

  const weekly = buildWeeklySummary(entries, history);
  const insights = buildInsights(entries);
  const favorites = buildFavorites(entries);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="mb-2 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
          👨‍👩‍👧 Tổng quan học tập
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard emoji="⭐" label="Ngôi sao đã nhận" value={stars} />
          <StatCard emoji="🎮" label="Trò chơi đã chơi" value={gamesPlayed} />
          <StatCard emoji="📚" label="Bài học" value={learningActivities} />
          <StatCard emoji="🎨" label="Hoạt động sáng tạo" value={creativeActivities} />
          <StatCard emoji="🌍" label="Khám phá" value={discoveries} />
          <StatCard emoji="⏱️" label="Thời gian học hôm nay" value={`${todayMinutes} phút`} />
        </div>
      </div>

      <Card className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-500 dark:bg-slate-700">
          <Clock size={20} aria-hidden="true" />
        </span>
        <div>
          <p className="font-heading font-bold text-stone-700 dark:text-stone-100">Hoạt động hôm nay</p>
          <p className="text-sm text-stone-500 dark:text-stone-300">
            Khoảng {todayMinutes} phút học tích cực hôm nay — chỉ để bố mẹ tham khảo, không phải chỉ tiêu.
          </p>
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">📅 Tuần này</h3>
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-700/60">
            <p className="font-heading text-lg font-extrabold text-stone-700 dark:text-stone-100">{weekly.gamesCount}</p>
            <p className="text-stone-500 dark:text-stone-300">🎮 Trò chơi</p>
          </div>
          <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-700/60">
            <p className="font-heading text-lg font-extrabold text-stone-700 dark:text-stone-100">{weekly.learningCount}</p>
            <p className="text-stone-500 dark:text-stone-300">📚 Học tập</p>
          </div>
          <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-700/60">
            <p className="font-heading text-lg font-extrabold text-stone-700 dark:text-stone-100">{weekly.artCount}</p>
            <p className="text-stone-500 dark:text-stone-300">🎨 Vẽ và âm nhạc</p>
          </div>
          <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-700/60">
            <p className="font-heading text-lg font-extrabold text-stone-700 dark:text-stone-100">{weekly.discoveries}</p>
            <p className="text-stone-500 dark:text-stone-300">🌍 Khám phá</p>
          </div>
          <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-700/60">
            <p className="font-heading text-lg font-extrabold text-amber-500">{weekly.starsThisWeek}</p>
            <p className="text-stone-500 dark:text-stone-300">⭐ Ngôi sao</p>
          </div>
          <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-700/60">
            <p className="font-heading text-lg font-extrabold text-stone-700 dark:text-stone-100">{last7DaysMinutes} min</p>
            <p className="text-stone-500 dark:text-stone-300">⏱️ Thời gian học</p>
          </div>
        </div>
      </Card>

      {insights.length > 0 && (
        <Card>
          <h3 className="mb-2 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">💡 Nhận xét</h3>
          <ul className="flex flex-col gap-1.5 text-sm text-stone-600 dark:text-stone-300">
            {insights.map((text, i) => (
              <li key={i}>“{text}”</li>
            ))}
          </ul>
        </Card>
      )}

      {favorites.length > 0 && (
        <Card>
          <h3 className="mb-2 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">❤️ Yêu thích</h3>
          <div className="flex flex-wrap gap-2">
            {favorites.map((f) => (
              <span
                key={f.label}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-600 dark:bg-slate-700 dark:text-rose-300"
              >
                {f.emoji} {f.label}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
