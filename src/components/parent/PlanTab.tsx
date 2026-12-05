import { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { Card } from '../ui/Card';
import { PrimaryButton } from '../ui/Button';
import { Modal } from '../ui/Overlays';
import { useDailyPlan } from '../../context/DailyPlanContext';
import { PLAN_SUBJECTS } from '../../curriculum';
import { isDayDone, isLessonDone, lessonDoneCount } from '../../curriculum/plan';
import { PLAN_SUBJECT_INFO } from '../../pages/TodayPage';

/** Parent view of the curriculum: sources, the 14-day plan, outcomes per lesson, controls. */
export default function PlanTab() {
  const { curriculum, state, openNextDay, resetPlan } = useDailyPlan();
  const [openDay, setOpenDay] = useState<number>(state.day);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">📚 Giáo án đang dùng</h3>
        <p className="mb-2 font-semibold text-stone-600 dark:text-stone-200">{curriculum.name}</p>
        <ul className="mb-3 list-disc pl-5 text-sm text-stone-500 dark:text-stone-300">
          {curriculum.sources.map((s) => (
            <li key={s.subject}>
              {PLAN_SUBJECT_INFO[s.subject].label}: {s.text}
            </li>
          ))}
        </ul>
        <p className="text-sm text-stone-500 dark:text-stone-300">
          Mỗi ngày khoảng {PLAN_SUBJECTS.reduce((n, s) => n + curriculum.minutes[s], 0)} phút: Tiếng Việt ~{curriculum.minutes.vietnamese}{' '}
          phút, Toán ~{curriculum.minutes.maths} phút, Tiếng Anh ~{curriculum.minutes.english} phút. Bài ngày tiếp theo tự mở vào ngày hôm sau
          khi bé học xong bài hôm nay.
        </p>
        {curriculum.reviewStatus === 'draft' && (
          <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-stone-600 dark:bg-slate-700 dark:text-stone-200">
            ⚠️ Thứ tự bài bám theo sách giáo khoa; nội dung bài tập được biên soạn riêng cho ứng dụng (không sao chép sách) với sự hỗ trợ
            của AI và <strong>chưa được giáo viên duyệt</strong>. Bố mẹ có thể đối chiếu với vở, sách của con ở lớp.
          </p>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
            📋 Kế hoạch {curriculum.days.length} ngày — đang ở ngày {state.day}
          </h3>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton tone="soft" onClick={openNextDay} disabled={state.day >= curriculum.days.length}>
              Mở bài ngày tiếp theo
            </PrimaryButton>
            <PrimaryButton tone="soft" onClick={() => setConfirmReset(true)}>
              Học lại từ ngày 1
            </PrimaryButton>
          </div>
        </div>
        <ol className="flex flex-col gap-2">
          {curriculum.days.map((d) => {
            const done = isDayDone(state, curriculum, d.day);
            const current = d.day === state.day;
            const expanded = openDay === d.day;
            return (
              <li key={d.day} className={`rounded-2xl border-2 ${current ? 'border-emerald-300' : 'border-transparent'} bg-stone-50 dark:bg-slate-700/60`}>
                <button
                  type="button"
                  onClick={() => setOpenDay(expanded ? 0 : d.day)}
                  className="flex w-full items-center gap-3 p-3 text-left"
                  aria-expanded={expanded}
                >
                  {done ? <CheckCircle2 className="shrink-0 text-emerald-500" aria-label="Đã xong" /> : <Circle className="shrink-0 text-stone-300" aria-label="Chưa xong" />}
                  <span className="font-semibold text-stone-700 dark:text-stone-100">Ngày {d.day}</span>
                  <span className="truncate text-sm text-stone-500 dark:text-stone-300">
                    {d.vietnamese.code} {d.vietnamese.title} · {d.maths.title} · {d.english.code}
                  </span>
                  {state.dayDoneOn[d.day] && (
                    <span className="ml-auto shrink-0 text-xs text-stone-400">
                      {state.dayDoneOn[d.day].split('-').reverse().join('/')}
                    </span>
                  )}
                </button>
                {expanded && (
                  <div className="grid gap-3 px-3 pb-3 md:grid-cols-3">
                    {PLAN_SUBJECTS.map((s) => {
                      const lesson = d[s];
                      return (
                        <div key={s} className="rounded-xl bg-white p-3 text-sm dark:bg-slate-800">
                          <p className="font-semibold text-stone-700 dark:text-stone-100">
                            {PLAN_SUBJECT_INFO[s].emoji} {PLAN_SUBJECT_INFO[s].label} — {lesson.code}: {lesson.title}
                          </p>
                          <p className="mt-1 text-xs text-stone-400">
                            {isLessonDone(state, d.day, lesson) ? '✅ Đã học' : `${lessonDoneCount(state, d.day, lesson)}/${lesson.activities.length} hoạt động`}
                          </p>
                          <p className="mt-2 text-xs font-semibold text-stone-500 dark:text-stone-300">Yêu cầu cần đạt:</p>
                          <ul className="list-disc pl-4 text-stone-500 dark:text-stone-300">
                            {lesson.objectives.map((o) => (
                              <li key={o}>{o}</li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </Card>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Học lại từ ngày 1?">
        <p className="mb-4 text-stone-600 dark:text-stone-300">
          Tiến độ giáo án sẽ quay về ngày 1. Ngôi sao, huy hiệu và lịch sử học vẫn được giữ.
        </p>
        <div className="flex justify-end gap-2">
          <PrimaryButton tone="soft" onClick={() => setConfirmReset(false)}>
            Hủy
          </PrimaryButton>
          <PrimaryButton
            onClick={() => {
              resetPlan();
              setConfirmReset(false);
            }}
          >
            Học lại
          </PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}
