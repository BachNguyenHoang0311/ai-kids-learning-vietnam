import { Card } from '../ui/Card';
import { LinearProgress } from '../ui/Indicators';
import { useProgress } from '../../context/ProgressContext';
import { progressPercent, subjectEmoji, subjectLabel } from '../../utils/parentInsights';
import type { Subject } from '../../types';
import { FEATURES } from '../../config/features';

const SUBJECT_ORDER: Subject[] = [
  'vietnamese',
  'maths',
  'english',
  'writing',
  ...(FEATURES.legacyHindi ? (['hindi'] as Subject[]) : []),
  'logic',
  'art',
  'music',
  'explore',
];
const SUBJECT_COLOR: Partial<Record<Subject, string>> = {
  vietnamese: 'bg-red-400',
  english: 'bg-sky-400',
  hindi: 'bg-orange-400',
  maths: 'bg-emerald-400',
  logic: 'bg-violet-400',
  writing: 'bg-rose-400',
  art: 'bg-pink-400',
  music: 'bg-amber-400',
  explore: 'bg-teal-400',
};

export default function ProgressTab() {
  const { progress } = useProgress();

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <h3 className="mb-4 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">📚 Tiến độ học tập</h3>
        <div className="flex flex-col gap-4">
          {SUBJECT_ORDER.map((subject) => (
            <LinearProgress
              key={subject}
              percent={progressPercent(progress[subject])}
              emoji={subjectEmoji(subject)}
              label={subjectLabel(subject)}
              colorClassName={SUBJECT_COLOR[subject]}
            />
          ))}
        </div>
        <p className="mt-4 text-xs text-stone-400 dark:text-stone-500">
          Tính theo số bài thực tế bé đã hoàn thành ở từng môn — không ước lượng.
        </p>
      </Card>
    </div>
  );
}
