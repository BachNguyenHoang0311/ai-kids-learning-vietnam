import { useSound } from '../../context/SoundContext';

const LANG_LABEL: Record<string, string> = {
  'vi-VN': 'tiếng Việt',
  'en-US': 'tiếng Anh',
};

/**
 * Fallback notice shown above lessons when the device cannot read a language aloud.
 * The lesson still works — every prompt is also shown as text — but a grown-up should know
 * the voice is missing and how to add it (see Parent Zone → Cài đặt → Giọng đọc).
 */
export default function VoiceNotice({ lang }: { lang: string }) {
  const { voiceStatus } = useSound();
  const status = voiceStatus(lang);
  if (status === 'available' || status === 'unknown') return null;

  const label = LANG_LABEL[lang] ?? lang;
  return (
    <div
      role="status"
      className="mb-4 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-sm text-stone-600 dark:border-amber-500/40 dark:bg-slate-800 dark:text-stone-200"
    >
      🔇{' '}
      {status === 'unsupported'
        ? 'Trình duyệt này chưa hỗ trợ đọc thành tiếng. Bé hãy nhờ bố mẹ đọc cùng nhé!'
        : `Thiết bị chưa có giọng đọc ${label}. Bé hãy nhờ bố mẹ đọc cùng, hoặc bố mẹ cài thêm giọng đọc trong Góc phụ huynh → Cài đặt.`}
    </div>
  );
}
