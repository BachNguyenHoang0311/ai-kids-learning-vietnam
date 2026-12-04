import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Star, Volume2, VolumeX } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { useProfile } from '../../context/ProfileContext';
import { IconButton } from '../ui/Button';
import { SparkleBurst } from '../effects/Effects';
import { Modal } from '../ui/Overlays';

export default function TopBar() {
  const { settings, toggleSound } = useSettings();
  const { play } = useSound();
  const { stars } = useRewards();
  const { profile } = useProfile();
  const [sparkling, setSparkling] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  const handleStarTap = () => {
    play('sparkle');
    setSparkling(true);
    window.setTimeout(() => setSparkling(false), 700);
  };

  const handlePhotoTap = () => {
    play('sparkle');
    setPhotoOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex items-start justify-between gap-3 bg-amber-50/90 px-4 py-3 backdrop-blur sm:px-6 dark:bg-slate-900/90">
        <div className="flex flex-col items-start gap-2">
          <Link to="/world" onClick={() => play('tap')} className="flex items-center gap-2">
            <span className="text-2xl" aria-hidden="true">
              🌈
            </span>
            <span className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
              Thế giới của {profile.name}
            </span>
          </Link>
          <button
            type="button"
            onClick={handlePhotoTap}
            aria-label="Lời chào cho bé"
            className="flex size-14 items-center justify-center rounded-full bg-white/90 text-3xl shadow-lg shadow-stone-400/20 transition-transform active:scale-95 hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 dark:bg-slate-800"
          >
            <span aria-hidden="true">🧒</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleStarTap}
            className="relative flex items-center gap-1 rounded-full bg-white px-4 py-2 font-heading font-bold text-amber-500 shadow-sm transition-transform active:scale-90 hover:scale-105 dark:bg-slate-800"
            aria-label={`Đã nhận ${stars} ngôi sao`}
          >
            <Star size={20} fill="currentColor" aria-hidden="true" />
            {stars}
            <SparkleBurst active={sparkling} />
          </button>

          <IconButton
            icon={settings.soundOn ? Volume2 : VolumeX}
            label={settings.soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            active={settings.soundOn}
            onClick={toggleSound}
          />

          <Link
            to="/parent"
            onClick={() => play('tap')}
            aria-label="Góc phụ huynh"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-stone-400 shadow-sm transition-transform active:scale-90 hover:scale-105 dark:bg-slate-800 dark:text-stone-300"
          >
            <Lock size={20} strokeWidth={2.25} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <Modal open={photoOpen} onClose={() => setPhotoOpen(false)} title={`Chào ${profile.name}!`}>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-sky-100 via-amber-50 to-pink-100 p-4 text-center dark:from-slate-700 dark:via-slate-800 dark:to-slate-700">
          <span className="absolute left-3 top-2 text-3xl" aria-hidden="true">
            ☁️
          </span>
          <span className="absolute right-3 top-3 text-3xl" aria-hidden="true">
            🌈
          </span>
          <span className="absolute bottom-3 left-3 text-3xl" aria-hidden="true">
            🌸
          </span>
          <span className="absolute bottom-3 right-3 text-3xl" aria-hidden="true">
            🦋
          </span>
          <span className="absolute left-1/2 top-2 -translate-x-1/2 text-xl" aria-hidden="true">
            ✨
          </span>
          <span className="relative block py-8 text-8xl" aria-hidden="true">
            🧒
          </span>
          <p className="mt-3 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
            Chào {profile.name}! Hôm nay mình cùng học nhé 💛
          </p>
        </div>
      </Modal>
    </>
  );
}
