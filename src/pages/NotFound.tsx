import { HomeButton } from '../components/ui/Button';
import Mascot from '../components/mascot/Mascot';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <Mascot mood="idle" size={110} message="Ối! Trang này chưa có 🌈" />
      <h1 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">Không tìm thấy trang</h1>
      <p className="max-w-xs text-stone-500 dark:text-stone-300">Mình quay về trang chủ nhé.</p>
      <HomeButton />
    </div>
  );
}
