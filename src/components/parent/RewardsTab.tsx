import { Card } from '../ui/Card';
import { EmptyState } from '../ui/Feedback';
import { useRewards } from '../../context/RewardsContext';
import { GARDEN_STAGES } from '../../data/constants';

export default function RewardsTab() {
  const { stars, gardenStage, history } = useRewards();

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <h3 className="mb-3 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">🌱 Các mốc khu vườn</h3>
        <p className="mb-3 text-sm text-stone-500 dark:text-stone-300">
          Ngôi sao giúp khu vườn của bé lớn lên. Giai đoạn hiện tại:{' '}
          <span className="font-bold text-stone-700 dark:text-stone-100">
            {GARDEN_STAGES.find((s) => s.stage === gardenStage)?.label}
          </span>
        </p>
        <ul className="flex flex-col gap-2">
          {GARDEN_STAGES.map((stage) => (
            <li
              key={stage.stage}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm ${
                stars >= stage.minStars
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-slate-700 dark:text-emerald-300'
                  : 'bg-stone-50 text-stone-400 dark:bg-slate-800 dark:text-stone-500'
              }`}
            >
              <span>
                {stage.emoji} {stage.label}
              </span>
              <span className="font-heading font-bold">⭐ {stage.minStars}+</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h3 className="mb-3 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">🏆 Lịch sử phần thưởng</h3>
        {history.length === 0 ? (
          <EmptyState emoji="⭐" title="Chưa có ngôi sao" description="Ngôi sao bé nhận được sẽ hiện ở đây." />
        ) : (
          <ul className="flex flex-col divide-y divide-stone-100 dark:divide-slate-700">
            {history.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-body font-semibold text-stone-600 dark:text-stone-200">{entry.reason}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-stone-400 dark:text-stone-500">
                    {new Date(entry.timestamp).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="font-heading font-bold text-amber-500">+{entry.amount} ⭐</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
