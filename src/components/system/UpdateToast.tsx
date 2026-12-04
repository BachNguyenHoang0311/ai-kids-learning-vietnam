import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { applyServiceWorkerUpdate } from '../../pwa/registerServiceWorker';

/**
 * Phase 10, item 34 — controlled update handling. When the service worker detects a new
 * deployed version, this small banner lets the person choose to refresh right away instead
 * of silently swapping code underneath them or leaving them stuck on a stale build forever.
 */
export default function UpdateToast() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    const handler = (e: Event) => setRegistration((e as CustomEvent<ServiceWorkerRegistration>).detail);
    window.addEventListener('akv:update-available', handler);
    return () => window.removeEventListener('akv:update-available', handler);
  }, []);

  if (!registration) return null;

  return (
    <div className="fixed inset-x-0 bottom-24 z-40 flex justify-center px-4">
      <button
        type="button"
        onClick={() => applyServiceWorkerUpdate(registration)}
        className="flex items-center gap-2 rounded-full bg-stone-800 px-5 py-3 font-heading text-sm font-bold text-white shadow-lg transition-transform active:scale-95 hover:scale-105"
      >
        <RefreshCw size={16} aria-hidden="true" />
        Đã có phiên bản mới — chạm để cập nhật
      </button>
    </div>
  );
}
