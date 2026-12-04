import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import { EmptyState } from '../components/ui/Feedback';
import { Modal } from '../components/ui/Overlays';
import Mascot from '../components/mascot/Mascot';
import DrawingCanvas from '../components/activities/DrawingCanvas';
import ColoringActivity from '../components/activities/ColoringActivity';
import { useGallery } from '../context/GalleryContext';
import { useProgress } from '../context/ProgressContext';
import { useSound } from '../context/SoundContext';
import { ART_CHALLENGES, COLORING_PAGES, SHAPE_BUILDER_PIECES, STAMP_EMOJIS, STICKER_CATEGORIES } from '../data/artContent';
import { randomPhrase } from '../utils';
import type { Creation, GalleryEntry } from '../types';

type ActivityId = 'draw' | 'color' | 'shapes' | 'stickers' | 'stamp' | 'gallery';

function CreationPreview({ creation, size = 140 }: { creation: Creation; size?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className="rounded-2xl bg-white dark:bg-slate-900">
      {creation.strokes.map((s) => (
        <polyline key={s.id} points={s.points.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={s.color} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {creation.stickers.map((s) => (
        <text key={s.id} x={s.x} y={s.y} textAnchor="middle" dominantBaseline="central" fontSize={36 * s.scale}>
          {s.emoji}
        </text>
      ))}
    </svg>
  );
}

function ColoringPreview({ entry, size = 140 }: { entry: GalleryEntry; size?: number }) {
  const page = COLORING_PAGES.find((p) => p.id === entry.coloringPageId);
  if (!page) return null;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className="rounded-2xl bg-white dark:bg-slate-900">
      {page.regions.map((r) => (
        <path key={r.id} d={r.d} fill={entry.coloringFills?.[r.id] ?? '#FFFFFF'} stroke="#A8A29E" strokeWidth={3} />
      ))}
      {page.detailD && <path d={page.detailD} fill="none" stroke="#57534E" strokeWidth={3} strokeLinecap="round" />}
    </svg>
  );
}

export default function ArtStudioHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [coloringPageId, setColoringPageId] = useState<string | null>(null);
  const [stickerCategoryId, setStickerCategoryId] = useState<string | null>(null);
  const [viewingEntry, setViewingEntry] = useState<GalleryEntry | null>(null);
  const [challenge] = useState(() => randomPhrase(ART_CHALLENGES));

  const { entries, save, remove, rename } = useGallery();
  const { recordActivityComplete } = useProgress();
  const { play } = useSound();

  const close = () => {
    setActiveActivity(null);
    setColoringPageId(null);
    setStickerCategoryId(null);
    setViewingEntry(null);
  };

  const handleSaveCreation = (creation: Creation, activityType: GalleryEntry['activityType'], title: string) => {
    save({ title, activityType, creation });
    recordActivityComplete('art');
  };

  const handleSaveColoring = (fills: Record<string, string>, pageId: string, title: string) => {
    save({ title, activityType: 'coloring', creation: { strokes: [], stickers: [] }, coloringPageId: pageId, coloringFills: fills });
    recordActivityComplete('art');
  };

  const exitButton = (
    <div className="mb-4">
      <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
        ✕ Thoát
      </button>
    </div>
  );

  if (activeActivity === 'draw') {
    return (
      <div>
        {exitButton}
        <DrawingCanvas onClose={close} onSave={(c) => handleSaveCreation(c, 'drawing', 'Tranh vẽ của bé')} />
      </div>
    );
  }

  if (activeActivity === 'shapes') {
    return (
      <div>
        {exitButton}
        <DrawingCanvas onClose={close} stickerEmojis={SHAPE_BUILDER_PIECES} onSave={(c) => handleSaveCreation(c, 'shapes', 'Ghép hình của bé')} />
      </div>
    );
  }

  if (activeActivity === 'stamp') {
    return (
      <div>
        {exitButton}
        <DrawingCanvas onClose={close} stickerEmojis={STAMP_EMOJIS} placementMode="tap" onSave={(c) => handleSaveCreation(c, 'stickers', 'Tranh đóng dấu của bé')} />
      </div>
    );
  }

  if (activeActivity === 'stickers') {
    const category = STICKER_CATEGORIES.find((c) => c.id === stickerCategoryId);
    if (!category) {
      return (
        <div>
          {exitButton}
          <SectionHeader title="Dán hình" subtitle="Chọn một chủ đề" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STICKER_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  play('tap');
                  setStickerCategoryId(c.id);
                }}
                className="flex flex-col items-center gap-2 rounded-3xl bg-white p-5 shadow-sm transition-transform active:scale-95 hover:-translate-y-1 hover:shadow-md dark:bg-slate-800"
              >
                <span className="text-3xl">{c.emojis[0]}</span>
                <span className="font-heading font-bold text-stone-700 dark:text-stone-100">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div>
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setStickerCategoryId(null)}
            className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200"
          >
            ✕ Thoát
          </button>
        </div>
        <DrawingCanvas onClose={() => setStickerCategoryId(null)} stickerEmojis={category.emojis} onSave={(c) => handleSaveCreation(c, 'stickers', `Tranh dán hình ${category.label.toLowerCase()}`)} />
      </div>
    );
  }

  if (activeActivity === 'color') {
    const page = COLORING_PAGES.find((p) => p.id === coloringPageId);
    if (!page) {
      return (
        <div>
          {exitButton}
          <SectionHeader title="Tô màu" subtitle="Chọn một bức tranh để tô" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {COLORING_PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  play('tap');
                  setColoringPageId(p.id);
                }}
                className="flex flex-col items-center gap-2 rounded-3xl bg-white p-5 shadow-sm transition-transform active:scale-95 hover:-translate-y-1 hover:shadow-md dark:bg-slate-800"
              >
                <span className="text-3xl">{p.emoji}</span>
                <span className="font-heading font-bold text-stone-700 dark:text-stone-100">{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div>
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setColoringPageId(null)}
            className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200"
          >
            ✕ Thoát
          </button>
        </div>
        <ColoringActivity page={page} onClose={() => setColoringPageId(null)} onSave={(fills) => handleSaveColoring(fills, page.id, `Tô màu: ${page.label}`)} />
      </div>
    );
  }

  if (activeActivity === 'gallery') {
    return (
      <div>
        {exitButton}
        <SectionHeader title="🖼️ Bộ sưu tập của bé" subtitle="Mọi bức tranh đã lưu, chỉ giữ trên thiết bị này" />
        {entries.length === 0 ? (
          <EmptyState emoji="🖼️" title="Chưa có tranh nào" description="Tranh vẽ và tranh tô màu bé lưu sẽ hiện ở đây." />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {entries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setViewingEntry(entry)}
                className="flex flex-col items-center gap-1 rounded-3xl bg-white p-3 shadow-sm transition-transform active:scale-95 hover:-translate-y-1 hover:shadow-md dark:bg-slate-800"
              >
                {entry.activityType === 'coloring' ? <ColoringPreview entry={entry} size={110} /> : <CreationPreview creation={entry.creation} size={110} />}
                <span className="mt-1 truncate text-xs font-bold text-stone-600 dark:text-stone-200">{entry.title}</span>
                <span className="text-[10px] text-stone-400">{new Date(entry.date).toLocaleDateString('vi-VN')}</span>
              </button>
            ))}
          </div>
        )}

        <Modal open={!!viewingEntry} onClose={() => setViewingEntry(null)} title={viewingEntry?.title}>
          {viewingEntry && (
            <div className="flex flex-col items-center gap-4">
              {viewingEntry.activityType === 'coloring' ? <ColoringPreview entry={viewingEntry} size={220} /> : <CreationPreview creation={viewingEntry.creation} size={220} />}
              <p className="text-xs text-stone-400">{new Date(viewingEntry.date).toLocaleDateString('vi-VN')}</p>
              <label className="w-full">
                <span className="mb-1 block text-sm font-semibold text-stone-500 dark:text-stone-300">Tên tranh</span>
                <input
                  type="text"
                  value={viewingEntry.title}
                  onChange={(e) => {
                    rename(viewingEntry.id, e.target.value);
                    setViewingEntry({ ...viewingEntry, title: e.target.value });
                  }}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 font-body text-stone-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 dark:border-slate-600 dark:bg-slate-900 dark:text-stone-100"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  remove(viewingEntry.id);
                  setViewingEntry(null);
                }}
                className="inline-flex items-center gap-2 rounded-full border-2 border-rose-200 px-4 py-2 font-heading font-bold text-rose-500 dark:border-rose-900"
              >
                <Trash2 size={16} aria-hidden="true" />
                Xóa
              </button>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <BackButton to="/create" />
      </div>
      <SectionHeader title="🎨 Xưởng vẽ" subtitle="Vẽ, tô màu và sáng tạo!" />

      <div className="mb-5 flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm dark:bg-slate-800">
        <Mascot mood="wave" size={64} />
        <p className="font-heading font-bold text-stone-600 dark:text-stone-200">{challenge}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <ActivityCard emoji="✏️" label="Vẽ" description="Bút chì, bút sáp và cọ vẽ" onClick={() => setActiveActivity('draw')} />
        <ActivityCard emoji="🖍️" label="Tô màu" description="Tô màu một bức tranh" onClick={() => setActiveActivity('color')} />
        <ActivityCard emoji="🔺" label="Ghép hình" description="Ghép ngôi nhà, rô-bốt…" onClick={() => setActiveActivity('shapes')} />
        <ActivityCard emoji="⭐" label="Dán hình" description="Con vật, thiên nhiên, xe cộ…" onClick={() => setActiveActivity('stickers')} />
        <ActivityCard emoji="🖨️" label="Đóng dấu" description="Đóng dấu ngôi sao, trái tim…" onClick={() => setActiveActivity('stamp')} />
        <ActivityCard emoji="🖼️" label="Bộ sưu tập" description="Xem những tranh đã lưu" onClick={() => setActiveActivity('gallery')} />
      </div>
    </div>
  );
}
