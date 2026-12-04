import { useState } from 'react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import TracingActivity from '../components/activities/TracingActivity';
import DrawingCanvas from '../components/activities/DrawingCanvas';
import { useProgress } from '../context/ProgressContext';
import { FEATURES } from '../config/features';
import {
  ENGLISH_TRACE_LETTERS,
  HINDI_TRACE_SWAR,
  HINDI_TRACE_VYANJAN,
  PRE_WRITING_STROKES,
  TRACE_NUMBERS,
  TRACE_SHAPES,
} from '../data/tracingContent';
import { pickRandom } from '../utils';
import type { TraceItem } from '../types';

type ActivityId = 'lines' | 'shapes' | 'numbers' | 'english' | 'hindi' | 'free';

const SESSION_SIZE = 4;
const HINDI_TRACE_POOL = [...HINDI_TRACE_SWAR, ...HINDI_TRACE_VYANJAN];

export default function WritingHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [items, setItems] = useState<TraceItem[]>([]);
  const { recordAttempt, recordActivityComplete } = useProgress();

  const start = (id: ActivityId, pool: TraceItem[]) => {
    setItems(pickRandom(pool, Math.min(SESSION_SIZE, pool.length)));
    setActiveActivity(id);
  };

  const close = () => setActiveActivity(null);

  if (activeActivity === 'free') {
    return (
      <div>
        <div className="mb-4">
          <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
            ✕ Thoát
          </button>
        </div>
        <DrawingCanvas simple onClose={close} />
      </div>
    );
  }

  if (activeActivity) {
    return (
      <div>
        <div className="mb-4">
          <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
            ✕ Thoát
          </button>
        </div>
        <TracingActivity items={items} onClose={close} onAttempt={() => recordAttempt('writing', true)} onFinish={() => recordActivityComplete('writing')} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <BackButton to="/learn" />
      </div>
      <SectionHeader title="✍️ Luyện viết" subtitle="Nét cơ bản, hình, chữ số và chữ cái" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="➖" label="Các nét cơ bản" description="Nét thẳng, cong, lượn sóng, gấp khúc" onClick={() => start('lines', PRE_WRITING_STROKES)} />
        <ActivityCard emoji="⭐" label="Tô hình" description="Hình tròn, vuông, tam giác…" onClick={() => start('shapes', TRACE_SHAPES)} />
        <ActivityCard emoji="🔢" label="Chữ số" description="Tô các số từ 0 đến 9" onClick={() => start('numbers', TRACE_NUMBERS)} />
        <ActivityCard emoji="🔤" label="Chữ cái tiếng Anh" description="Tô chữ A đến Z" onClick={() => start('english', ENGLISH_TRACE_LETTERS)} />
        {FEATURES.legacyHindi && (
          <ActivityCard emoji="🇮🇳" label="Chữ Hindi" description="स्वर और व्यंजन" onClick={() => start('hindi', HINDI_TRACE_POOL)} />
        )}
        <ActivityCard emoji="✏️" label="Viết tự do" description="Vẽ tự do, không áp lực" onClick={() => setActiveActivity('free')} />
      </div>
    </div>
  );
}
