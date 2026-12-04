import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { PrimaryButton, IconButton } from '../components/ui/Button';
import Mascot from '../components/mascot/Mascot';
import { FloatingClouds } from '../components/effects/Effects';
import { useProfile } from '../context/ProfileContext';
import { useSettings } from '../context/SettingsContext';
import { useSound } from '../context/SoundContext';
import { getTimeBasedGreeting, randomPhrase } from '../utils';
import { MASCOT_PHRASES } from '../data/constants';

export default function Welcome() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { settings, toggleSound } = useSettings();
  const { play } = useSound();
  const [greetPhrase] = useState(() => randomPhrase(MASCOT_PHRASES.greeting));
  const greeting = getTimeBasedGreeting(profile.name);

  const handleStart = () => {
    play('welcome');
    navigate('/world');
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-sky-100 via-amber-50 to-violet-100 px-6 py-10 text-center dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
      <FloatingClouds />

      <div className="absolute right-4 top-4">
        <IconButton
          icon={settings.soundOn ? Volume2 : VolumeX}
          label={settings.soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
          active={settings.soundOn}
          onClick={toggleSound}
        />
      </div>

      <span className="text-6xl" aria-hidden="true">
        🌈
      </span>

      <div className="mt-2">
        <Mascot mood="wave" message={greetPhrase} size={110} />
      </div>

      <h1 className="mt-5 font-heading text-4xl font-extrabold text-stone-700 dark:text-stone-50 sm:text-5xl">
        Bé vui học lớp 1
      </h1>

      <p className="mt-3 font-heading text-xl font-bold text-stone-500 dark:text-stone-200">
        {greeting.emoji} {greeting.text}
      </p>

      <p className="mt-1 font-heading text-lg text-amber-500">✨ Vừa học vừa chơi! ✨</p>

      <div className="mt-8">
        <PrimaryButton onClick={handleStart} className="text-xl">
          Bắt đầu nào 🚀
        </PrimaryButton>
      </div>
    </div>
  );
}
