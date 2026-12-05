import { useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BackButton, PrimaryButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import VoiceNotice from '../components/ui/VoiceNotice';
import { ConfettiBurst } from '../components/effects/Effects';
import FlashCardActivity from '../components/activities/FlashCardActivity';
import FindItActivity from '../components/activities/FindItActivity';
import TracingActivity from '../components/activities/TracingActivity';
import { useDailyPlan } from '../context/DailyPlanContext';
import { useProgress } from '../context/ProgressContext';
import { useRewards } from '../context/RewardsContext';
import { PLAN_SUBJECTS, type Lesson, type PlanSubject } from '../curriculum';
import { activityLabel, buildActivity } from '../curriculum/activityBuilders';
import { activityKey, isDayDone, isLessonDone, lessonDoneCount } from '../curriculum/plan';

export const PLAN_SUBJECT_INFO: Record<PlanSubject, { label: string; emoji: string; lang: string; card: string }> = {
  vietnamese: { label: 'Tiếng Việt', emoji: '📖', lang: 'vi-VN', card: 'bg-rose-50 dark:bg-slate-800' },
  maths: { label: 'Toán', emoji: '🔢', lang: 'vi-VN', card: 'bg-sky-50 dark:bg-slate-800' },
  english: { label: 'Tiếng Anh', emoji: '🔤', lang: 'en-US', card: 'bg-amber-50 dark:bg-slate-800' },
};

const exitButtonClass =
  'rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200';

/** Runs one lesson's activities in order on the existing engines, resuming where the child stopped. */
function LessonPlayer({ day, lesson, onExit }: { day: number; lesson: Lesson; onExit: () => void }) {
  const { state, markDone } = useDailyPlan();
  const { recordAttempt, recordActivityComplete } = useProgress();
  const { addStars } = useRewards();
  const firstOpen = lesson.activities.findIndex((_, i) => !state.done[activityKey(day, lesson.subject, i)]);
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen);
  // A ref, not state: engines call onComplete/onFinish and then onClose in the same tick,
  // so close() must see the flag immediately (state would still read the stale value).
  const finishedStep = useRef(false);
  const [lessonComplete, setLessonComplete] = useState(false);

  const spec = lesson.activities[index];
  const runnable = useMemo(() => buildActivity(spec), [spec]);
  const info = PLAN_SUBJECT_INFO[lesson.subject];

  const finishStep = () => {
    if (finishedStep.current) return;
    finishedStep.current = true;
    markDone(day, lesson.subject, index);
    recordActivityComplete(lesson.subject, `${lesson.code}: ${activityLabel(spec)}`);
  };

  // Engines call onClose for both "exit" and "done" — advance only when the step was finished.
  const close = () => {
    if (!finishedStep.current) return onExit();
    if (index + 1 < lesson.activities.length) {
      finishedStep.current = false;
      setIndex(index + 1);
    } else {
      addStars(1, `Học xong ${info.label} – ${lesson.code}`, lesson.subject);
      setLessonComplete(true);
    }
  };

  if (lessonComplete) {
    return (
      <div className="relative flex flex-col items-center gap-4 py-10 text-center">
        <ConfettiBurst active />
        <span className="text-7xl" aria-hidden="true">🏆</span>
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">Giỏi quá! Xong bài {info.label} rồi!</h2>
        <p className="text-stone-500 dark:text-stone-300">
          {lesson.code}: {lesson.title}
        </p>
        <PrimaryButton onClick={onExit} className="px-6 py-3 text-lg">
          Về bài học hôm nay
        </PrimaryButton>
      </div>
    );
  }

  const onAttempt = (correct: boolean) => recordAttempt(lesson.subject, correct);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button type="button" onClick={onExit} className={exitButtonClass}>
          ✕ Thoát
        </button>
        <span className="text-sm font-semibold text-stone-500 dark:text-stone-300">
          Bước {index + 1}/{lesson.activities.length}
        </span>
      </div>
      <p className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
        {info.emoji} {lesson.code}: {lesson.title}
      </p>
      <p className="mb-3 text-stone-500 dark:text-stone-300">{activityLabel(spec)}</p>
      <VoiceNotice lang={info.lang} />
      {/* key forces a fresh engine per step */}
      <div key={`${lesson.id}-${index}`}>
        {runnable.kind === 'flash' && <FlashCardActivity items={runnable.items} onComplete={finishStep} onClose={close} />}
        {runnable.kind === 'findit' && (
          <FindItActivity rounds={runnable.rounds} onAttempt={onAttempt} onFinish={finishStep} onClose={close} />
        )}
        {runnable.kind === 'trace' && (
          <TracingActivity items={runnable.items} onAttempt={() => onAttempt(true)} onFinish={finishStep} onClose={close} />
        )}
      </div>
    </div>
  );
}

/** "Bài học hôm nay": the personalised 30-minute plan — one lesson per subject. */
export default function TodayPage() {
  const { curriculum, state, today } = useDailyPlan();
  const [active, setActive] = useState<PlanSubject | null>(null);
  const dayDone = isDayDone(state, curriculum, today.day);

  if (active) {
    return <LessonPlayer day={today.day} lesson={today[active]} onExit={() => setActive(null)} />;
  }

  const totalMinutes = PLAN_SUBJECTS.reduce((sum, s) => sum + curriculum.minutes[s], 0);

  return (
    <div className="relative">
      <ConfettiBurst active={dayDone} />
      <div className="mb-4">
        <BackButton to="/world" />
      </div>
      <SectionHeader
        title="📚 Bài học hôm nay"
        subtitle={`Ngày ${today.day}/${curriculum.days.length} · khoảng ${totalMinutes} phút`}
      />

      {dayDone && (
        <Card className="mb-4 text-center">
          <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">🎉 Bé đã học xong bài hôm nay!</p>
          <p className="text-stone-500 dark:text-stone-300">
            {today.day < curriculum.days.length ? 'Ngày mai sẽ có bài mới. Bé có thể học lại hoặc đi chơi nhé!' : 'Bé đã học xong cả chương trình 14 ngày. Tuyệt vời!'}
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLAN_SUBJECTS.map((subject) => {
          const lesson = today[subject];
          const info = PLAN_SUBJECT_INFO[subject];
          const doneCount = lessonDoneCount(state, today.day, lesson);
          const complete = isLessonDone(state, today.day, lesson);
          return (
            <button
              key={subject}
              type="button"
              onClick={() => setActive(subject)}
              className={`flex flex-col gap-2 rounded-3xl p-5 text-left shadow-md transition-transform hover:scale-[1.02] active:scale-95 ${info.card}`}
            >
              <span className="flex items-center justify-between">
                <span className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
                  {info.emoji} {info.label}
                </span>
                {complete && <CheckCircle2 className="text-emerald-500" aria-label="Đã xong" />}
              </span>
              <span className="text-sm font-semibold text-stone-500 dark:text-stone-300">{lesson.code}</span>
              <span className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">{lesson.title}</span>
              <span className="h-2 w-full overflow-hidden rounded-full bg-white/80 dark:bg-slate-700">
                <span
                  className="block h-full rounded-full bg-emerald-400"
                  style={{ width: `${(doneCount / lesson.activities.length) * 100}%` }}
                />
              </span>
              <span className="text-sm text-stone-500 dark:text-stone-300">
                {doneCount}/{lesson.activities.length} hoạt động · ~{curriculum.minutes[subject]} phút ·{' '}
                <strong>{complete ? 'Học lại' : doneCount > 0 ? 'Học tiếp' : 'Bắt đầu'}</strong>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
