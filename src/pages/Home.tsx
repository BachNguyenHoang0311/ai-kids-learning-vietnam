import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Star } from 'lucide-react';
import Mascot from '../components/mascot/Mascot';
import { AreaCard } from '../components/ui/Card';
import { PrimaryButton } from '../components/ui/Button';
import Garden from '../components/garden/Garden';
import { ConfettiBurst, FloatingClouds } from '../components/effects/Effects';
import { useProfile } from '../context/ProfileContext';
import { useRewards } from '../context/RewardsContext';
import { useTimeOfDay } from '../hooks';
import { getTimeBasedGreeting, randomPhrase } from '../utils';
import { AREAS, MASCOT_PHRASES } from '../data/constants';

export default function Home() {
  useTimeOfDay(); // re-renders periodically so the greeting stays fresh across a long-open tab
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { stars, gardenStage } = useRewards();
  const [mascotMessage, setMascotMessage] = useState<string | undefined>(undefined);
  const [celebrating, setCelebrating] = useState(false);
  const greeting = getTimeBasedGreeting(profile.name);

  const handleMascotTap = () => {
    setMascotMessage(randomPhrase(MASCOT_PHRASES.encourage));
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 850);
  };

  const handleSurpriseTap = () => {
    const area = AREAS[Math.floor(Math.random() * AREAS.length)];
    setMascotMessage(`Mình cùng đến khu ${area.label} nhé! ✨`);
    setCelebrating(true);
    window.setTimeout(() => navigate(`/${area.id}`), 280);
  };

  return (
    <div className="relative">
      <FloatingClouds />
      <ConfettiBurst active={celebrating} />

      <div className="relative flex flex-col items-center gap-1 text-center">
        <h1 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100 sm:text-3xl">
          {greeting.emoji} {greeting.text}
        </h1>
        <p className="text-stone-500 dark:text-stone-300">Hôm nay bé muốn làm gì nào?</p>
      </div>

      <div className="relative mt-4 flex justify-center">
        <Mascot
          mood="idle"
          tappable
          message={mascotMessage}
          onTap={handleMascotTap}
          size={100}
        />
      </div>

      <div className="relative mt-3 flex justify-center">
        <PrimaryButton onClick={handleSurpriseTap} className="px-6 py-3 text-lg">
          <Sparkles size={21} aria-hidden="true" />
          Bất ngờ nào!
        </PrimaryButton>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {AREAS.map((area, index) => (
          <div
            key={area.id}
            className="animate-pop-in"
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <AreaCard area={area} />
          </div>
        ))}
      </div>

      <Link
        to="/rewards"
        className="mt-5 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50 p-5 shadow-sm transition-transform active:scale-95 hover:-translate-y-1 hover:shadow-md dark:from-slate-800 dark:to-slate-800"
      >
        <Garden stage={gardenStage} size={64} />
        <div className="flex-1 text-left">
          <p className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">Khu vườn của {profile.name}</p>
          <p className="text-sm text-stone-500 dark:text-stone-300">Chạm để xem phần thưởng lớn lên!</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-heading font-bold text-amber-500 shadow-sm dark:bg-slate-700">
          <Star size={18} fill="currentColor" aria-hidden="true" />
          {stars}
        </div>
      </Link>
    </div>
  );
}
