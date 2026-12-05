import { useState } from 'react';
import { LayoutDashboard, CalendarDays, TrendingUp, History, Trophy, Award, Database, SlidersHorizontal } from 'lucide-react';
import { HomeButton } from '../components/ui/Button';
import { SectionHeader } from '../components/ui/Indicators';
import ParentGate from '../components/parent/ParentGate';
import DashboardTab from '../components/parent/DashboardTab';
import PlanTab from '../components/parent/PlanTab';
import ProgressTab from '../components/parent/ProgressTab';
import ActivityTab from '../components/parent/ActivityTab';
import RewardsTab from '../components/parent/RewardsTab';
import AchievementsTab from '../components/parent/AchievementsTab';
import DataTab from '../components/parent/DataTab';
import SettingsTab from '../components/parent/SettingsTab';

type TabId = 'dashboard' | 'plan' | 'progress' | 'activity' | 'rewards' | 'achievements' | 'data' | 'settings';

const TABS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'plan', label: 'Giáo án', icon: CalendarDays },
  { id: 'progress', label: 'Tiến độ', icon: TrendingUp },
  { id: 'activity', label: 'Hoạt động', icon: History },
  { id: 'rewards', label: 'Phần thưởng', icon: Trophy },
  { id: 'achievements', label: 'Huy hiệu', icon: Award },
  { id: 'data', label: 'Dữ liệu', icon: Database },
  { id: 'settings', label: 'Cài đặt', icon: SlidersHorizontal },
];

/**
 * Parent Mode (Phase 9). Kept visually consistent with the rest of the app (same cards,
 * buttons, and colors) but clearly distinct via a tabbed, information-dense layout the
 * child never sees — Child Mode's nav (Play/Learn/Create/Explore) is untouched.
 */
export default function ParentZone() {
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<TabId>('dashboard');

  if (!unlocked) return <ParentGate onUnlock={() => setUnlocked(true)} />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <HomeButton />
      </div>

      <SectionHeader title="Góc phụ huynh" subtitle="Tiến độ, phần thưởng và cài đặt của bé" icon={LayoutDashboard} />

      <div className="mb-5 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Các mục của Góc phụ huynh">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 font-heading text-sm font-bold transition-colors ${
              tab === id
                ? 'bg-stone-800 text-white dark:bg-amber-400 dark:text-stone-900'
                : 'bg-white text-stone-500 shadow-sm dark:bg-slate-800 dark:text-stone-300'
            }`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && <DashboardTab />}
      {tab === 'plan' && <PlanTab />}
      {tab === 'progress' && <ProgressTab />}
      {tab === 'activity' && <ActivityTab />}
      {tab === 'rewards' && <RewardsTab />}
      {tab === 'achievements' && <AchievementsTab />}
      {tab === 'data' && <DataTab />}
      {tab === 'settings' && <SettingsTab />}
    </div>
  );
}
