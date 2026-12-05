import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import TopBar from './components/navigation/TopBar';
import BottomNav from './components/navigation/BottomNav';
import ErrorBoundary from './components/system/ErrorBoundary';
import UpdateToast from './components/system/UpdateToast';
import { LoadingState } from './components/ui/Feedback';
import Welcome from './pages/Welcome';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import Rewards from './pages/Rewards';
import NotFound from './pages/NotFound';
import { useSettings } from './context/SettingsContext';
import { FEATURES } from './config/features';

// Phase 10 performance pass (items 42-43): every hub/activity page is code-split, so the
// initial bundle only has to contain Welcome/Home/CategoryPage. Nothing about behavior
// changes — React.lazy + Suspense just defers downloading a page until it's visited.
const VietnameseHub = lazy(() => import('./pages/VietnameseHub'));
const TodayPage = lazy(() => import('./pages/TodayPage'));
const EnglishHub = lazy(() => import('./pages/EnglishHub'));
const HindiHub = lazy(() => import('./pages/HindiHub'));
const MathsHub = lazy(() => import('./pages/MathsHub'));
const LogicHub = lazy(() => import('./pages/LogicHub'));
const WritingHub = lazy(() => import('./pages/WritingHub'));
const ArtStudioHub = lazy(() => import('./pages/ArtStudioHub'));
const MusicRoomHub = lazy(() => import('./pages/MusicRoomHub'));
const GameCenterHub = lazy(() => import('./pages/GameCenterHub'));
const ExploreCategoryPage = lazy(() => import('./pages/ExploreCategoryPage'));
const ParentZone = lazy(() => import('./pages/ParentZone'));

function AppShell() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-4 sm:px-6">
        <ErrorBoundary>
          <Suspense fallback={<LoadingState label="Đang chuẩn bị…" />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <BottomNav />
      <UpdateToast />
    </div>
  );
}

export default function App() {
  const { settings } = useSettings();

  // Night mode is global, so this lives above the router and runs on every route, including Welcome.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.nightMode);
  }, [settings.nightMode]);

  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route element={<AppShell />}>
        <Route path="/world" element={<Home />} />
        <Route path="/learn" element={<CategoryPage areaId="learn" />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/learn/vietnamese" element={<VietnameseHub />} />
        <Route path="/learn/english" element={<EnglishHub />} />
        {FEATURES.legacyHindi && <Route path="/learn/hindi" element={<HindiHub />} />}
        <Route path="/learn/maths" element={<MathsHub />} />
        <Route path="/learn/writing" element={<WritingHub />} />
        <Route path="/play" element={<CategoryPage areaId="play" />} />
        <Route path="/play/logic" element={<LogicHub />} />
        <Route path="/play/games" element={<GameCenterHub />} />
        <Route path="/create" element={<CategoryPage areaId="create" />} />
        <Route path="/create/drawing" element={<ArtStudioHub />} />
        <Route path="/create/music" element={<MusicRoomHub />} />
        <Route path="/explore" element={<CategoryPage areaId="explore" />} />
        <Route path="/explore/animals" element={<ExploreCategoryPage categoryId="animals" />} />
        <Route path="/explore/vehicles" element={<ExploreCategoryPage categoryId="vehicles" />} />
        <Route path="/explore/nature" element={<ExploreCategoryPage categoryId="nature" />} />
        <Route path="/explore/weather" element={<ExploreCategoryPage categoryId="weather" />} />
        <Route path="/explore/body" element={<ExploreCategoryPage categoryId="body" />} />
        <Route path="/explore/jobs" element={<ExploreCategoryPage categoryId="jobs" />} />
        <Route path="/explore/food" element={<ExploreCategoryPage categoryId="food" />} />
        <Route path="/explore/vietnam" element={<ExploreCategoryPage categoryId="vietnam" />} />
        {FEATURES.legacyHindi && <Route path="/explore/india" element={<ExploreCategoryPage categoryId="india" />} />}
        <Route path="/explore/world" element={<ExploreCategoryPage categoryId="world" />} />
        <Route path="/explore/space" element={<ExploreCategoryPage categoryId="space" />} />
        <Route path="/explore/science" element={<ExploreCategoryPage categoryId="science" />} />
        <Route path="/rewards" element={<Rewards />} />
        {/* The upstream owner's personal photo gallery was removed; old links land on the art studio. */}
        <Route path="/gallery" element={<Navigate to="/create/drawing" replace />} />
        <Route path="/parent" element={<ParentZone />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
