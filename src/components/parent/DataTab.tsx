import { useRef, useState } from 'react';
import { Download, Upload, Trash2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Overlays';
import { PrimaryButton } from '../ui/Button';
import { useProfile } from '../../context/ProfileContext';
import { useProgress } from '../../context/ProgressContext';
import { useRewards } from '../../context/RewardsContext';
import { useAchievements } from '../../context/AchievementsContext';
import { useActivityLog } from '../../context/ActivityLogContext';
import { useGallery } from '../../context/GalleryContext';
import { useSession } from '../../context/SessionContext';
import { type BackupData, downloadCsv, downloadJson, validateBackup } from '../../utils/dataBackup';

export default function DataTab() {
  const profile = useProfile();
  const progress = useProgress();
  const rewards = useRewards();
  const achievements = useAchievements();
  const activityLog = useActivityLog();
  const gallery = useGallery();
  const session = useSession();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<BackupData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const buildBackup = (): BackupData => ({
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    profile: profile.profile,
    progress: progress.progress,
    rewards: { stars: rewards.stars, visitedAreas: rewards.visitedAreas, history: rewards.history },
    achievements: achievements.achievements,
    activityLog: activityLog.entries,
    gallery: gallery.entries,
    session: { daily: session.daily },
  });

  const handleExportJson = () => downloadJson(buildBackup());
  const handleExportCsv = () => downloadCsv(activityLog.entries);

  const handleFileChosen = async (file: File) => {
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!validateBackup(parsed)) {
        setImportError('Tệp này không phải bản sao lưu của ứng dụng.');
        return;
      }
      setPendingImport(parsed);
    } catch {
      setImportError('Không đọc được tệp. Vui lòng chọn tệp sao lưu .json hợp lệ.');
    }
  };

  const applyImport = () => {
    if (!pendingImport) return;
    profile.replaceProfile(pendingImport.profile);
    progress.importProgress(pendingImport.progress);
    rewards.importRewards(pendingImport.rewards);
    achievements.importAchievements(pendingImport.achievements ?? {});
    activityLog.importEntries(pendingImport.activityLog);
    gallery.importEntries(pendingImport.gallery);
    session.importSession(pendingImport.session ?? { daily: {} });
    setPendingImport(null);
  };

  const applyReset = () => {
    progress.resetProgress();
    rewards.resetProgress();
    gallery.clear();
    activityLog.clear();
    session.resetSession();
    achievements.resetAchievements();
    setConfirmReset(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">📤 Xuất dữ liệu</h3>
        <p className="mb-3 text-sm text-stone-500 dark:text-stone-300">
          Lưu bản sao tiến độ học của bé. Không bao giờ kèm mã PIN phụ huynh hay dữ liệu không cần thiết.
        </p>
        <div className="flex flex-wrap gap-3">
          <PrimaryButton tone="soft" onClick={handleExportJson} className="!px-5 !py-3 !text-base">
            <Download size={18} aria-hidden="true" /> Xuất JSON
          </PrimaryButton>
          <PrimaryButton tone="soft" onClick={handleExportCsv} className="!px-5 !py-3 !text-base">
            <Download size={18} aria-hidden="true" /> Xuất CSV hoạt động
          </PrimaryButton>
        </div>
      </Card>

      <Card>
        <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">📥 Khôi phục bản sao lưu</h3>
        <p className="mb-3 text-sm text-stone-500 dark:text-stone-300">Khôi phục tiến độ từ bản sao lưu đã xuất trước đó.</p>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileChosen(file);
            e.target.value = '';
          }}
        />
        <PrimaryButton tone="soft" onClick={() => fileInputRef.current?.click()} className="!px-5 !py-3 !text-base">
          <Upload size={18} aria-hidden="true" /> Chọn tệp sao lưu
        </PrimaryButton>
        {importError && <p className="mt-2 text-sm font-semibold text-rose-500">{importError}</p>}
      </Card>

      <Card className="border-2 border-rose-100 dark:border-rose-900/40">
        <h3 className="mb-1 font-heading text-lg font-bold text-rose-600 dark:text-rose-300">🗑️ Xóa tiến độ</h3>
        <p className="mb-3 text-sm text-stone-500 dark:text-stone-300">
          Xóa vĩnh viễn tiến độ học của bé trên thiết bị này. Không thể hoàn tác.
        </p>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 rounded-full border-2 border-rose-200 bg-rose-50 px-5 py-3 font-heading font-bold text-rose-600 transition-transform active:scale-95 hover:scale-105 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300"
        >
          <Trash2 size={18} aria-hidden="true" /> Xóa tiến độ
        </button>
      </Card>

      <Modal open={!!pendingImport} onClose={() => setPendingImport(null)} title="Thay thế tiến độ hiện tại?">
        <p className="mb-4 text-sm text-stone-600 dark:text-stone-300">
          Tiến độ hiện tại sẽ được thay bằng bản sao lưu ngày{' '}
          {pendingImport && new Date(pendingImport.exportedAt).toLocaleDateString('vi-VN')}. Tiếp tục?
        </p>
        <div className="flex justify-end gap-3">
          <PrimaryButton tone="soft" onClick={() => setPendingImport(null)}>
            Hủy
          </PrimaryButton>
          <PrimaryButton onClick={applyImport}>Khôi phục</PrimaryButton>
        </div>
      </Modal>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Xóa toàn bộ tiến độ?">
        <p className="mb-4 text-sm text-stone-600 dark:text-stone-300">
          Toàn bộ tiến độ học của bé trên thiết bị này sẽ bị xóa vĩnh viễn.
        </p>
        <div className="flex justify-end gap-3">
          <PrimaryButton tone="soft" onClick={() => setConfirmReset(false)}>
            Hủy
          </PrimaryButton>
          <PrimaryButton onClick={applyReset} className="!from-rose-500 !to-rose-600">
            Xóa
          </PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}
