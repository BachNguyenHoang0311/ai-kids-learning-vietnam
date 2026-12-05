import type { ReactNode } from 'react';
import { DailyPlanProvider } from './context/DailyPlanContext';
import { SettingsProvider } from './context/SettingsContext';
import { SoundProvider } from './context/SoundContext';
import { ProfileProvider } from './context/ProfileContext';
import { ActivityLogProvider } from './context/ActivityLogContext';
import { RewardsProvider } from './context/RewardsContext';
import { ProgressProvider } from './context/ProgressContext';
import { GalleryProvider } from './context/GalleryContext';
import { SessionProvider } from './context/SessionContext';
import { AchievementsProvider } from './context/AchievementsContext';
import { AIContextProvider } from './context/AIContext';

/**
 * Every app-wide context, in dependency order. Extracted from main.tsx so tests can render the
 * real app with the real providers (see src/test/).
 *  - SoundProvider reads settings, so SettingsProvider must wrap it.
 *  - ActivityLogProvider wraps Rewards/Progress because both log into it.
 *  - AchievementsProvider must be inside Progress/Rewards/Gallery — it reads all three.
 *  - AIContextProvider must be inside Settings/Progress/Rewards/Session — it reads all four.
 */
export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <SoundProvider>
        <ProfileProvider>
          <ActivityLogProvider>
            <RewardsProvider>
              <ProgressProvider>
                <GalleryProvider>
                  <SessionProvider>
                    <AchievementsProvider>
                      <AIContextProvider>
                        <DailyPlanProvider>{children}</DailyPlanProvider>
                      </AIContextProvider>
                    </AchievementsProvider>
                  </SessionProvider>
                </GalleryProvider>
              </ProgressProvider>
            </RewardsProvider>
          </ActivityLogProvider>
        </ProfileProvider>
      </SoundProvider>
    </SettingsProvider>
  );
}
