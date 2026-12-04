import { useState } from 'react';
import { Card } from '../ui/Card';
import { ToggleSwitch } from '../ui/Indicators';
import { PrimaryButton } from '../ui/Button';
import { useProfile } from '../../context/ProfileContext';
import { useSettings } from '../../context/SettingsContext';
import { useSound } from '../../context/SoundContext';
import { FEATURES } from '../../config/features';
import type { VoiceStatus } from '../../utils/speech';
import type { ParentGateMode } from '../../types';

const GATE_OPTIONS: { mode: ParentGateMode; label: string; description: string }[] = [
  { mode: 'hold', label: 'Nhấn giữ để vào', description: 'Nhấn giữ nút 3 giây. Không cần cài đặt.' },
  { mode: 'question', label: 'Câu hỏi cho người lớn', description: 'Một phép cộng đơn giản, mỗi lần một khác.' },
  { mode: 'pin', label: 'Mã PIN phụ huynh', description: 'Mã PIN 4 số do bố mẹ chọn. Chỉ lưu trên thiết bị này.' },
];

const VOICE_LABEL: Record<VoiceStatus, string> = {
  available: '✅ Có sẵn',
  missing: '⚠️ Chưa có',
  unknown: '⏳ Đang kiểm tra',
  unsupported: '❌ Trình duyệt không hỗ trợ',
};

export default function SettingsTab() {
  const { voiceStatus } = useSound();
  const { profile, ageLabel, setName, setBirthday } = useProfile();
  const { settings, toggleSound, toggleMusic, toggleNightMode, toggleAI, setParentGateMode, setParentPin, clearParentPin } =
    useSettings();
  const [pinDraft, setPinDraft] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const handleSetPin = () => {
    if (!/^\d{4}$/.test(pinDraft)) {
      setPinError('Vui lòng nhập đúng 4 chữ số.');
      return;
    }
    setParentPin(pinDraft);
    setParentGateMode('pin');
    setPinDraft('');
    setPinError(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <h3 className="mb-3 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">Hồ sơ của bé</h3>
        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-semibold text-stone-500 dark:text-stone-300">Tên gọi</span>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 font-body text-stone-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 dark:border-slate-600 dark:bg-slate-900 dark:text-stone-100"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-stone-500 dark:text-stone-300">Ngày sinh</span>
          <input
            type="date"
            value={profile.birthday}
            onChange={(e) => setBirthday(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 font-body text-stone-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 dark:border-slate-600 dark:bg-slate-900 dark:text-stone-100"
          />
        </label>
        {ageLabel && <p className="mt-2 text-sm text-stone-500 dark:text-stone-300">Hiện tại {ageLabel}</p>}
      </Card>

      <Card className="flex flex-col gap-2">
        <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">Âm thanh và hiển thị</h3>
        <ToggleSwitch checked={settings.soundOn} onChange={toggleSound} label="🔊 Hiệu ứng âm thanh" />
        <ToggleSwitch checked={settings.musicOn} onChange={toggleMusic} label="🎵 Nhạc nền" />
        <ToggleSwitch checked={settings.nightMode} onChange={toggleNightMode} label="🌙 Chế độ ban đêm" />
      </Card>

      <Card>
        <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">Bảo vệ Góc phụ huynh</h3>
        <p className="mb-3 text-sm text-stone-500 dark:text-stone-300">Chọn cách bảo vệ Góc phụ huynh.</p>
        <div className="flex flex-col gap-2">
          {GATE_OPTIONS.map((opt) => (
            <button
              key={opt.mode}
              type="button"
              onClick={() => (opt.mode === 'pin' ? undefined : setParentGateMode(opt.mode))}
              className={`rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                settings.parentGateMode === opt.mode
                  ? 'border-amber-300 bg-amber-50 dark:border-amber-500 dark:bg-slate-700'
                  : 'border-stone-100 bg-white dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <p className="font-body font-bold text-stone-700 dark:text-stone-100">{opt.label}</p>
              <p className="text-xs text-stone-500 dark:text-stone-300">{opt.description}</p>
            </button>
          ))}
        </div>

        {settings.parentGateMode === 'pin' && (
          <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-stone-50 p-3 dark:bg-slate-700/60">
            <p className="text-sm font-semibold text-stone-600 dark:text-stone-200">
              {settings.parentPinHash ? 'Đổi mã PIN phụ huynh' : 'Đặt mã PIN phụ huynh 4 số'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-24 rounded-xl border border-stone-200 bg-white px-3 py-2 text-center font-heading tracking-widest text-stone-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 dark:border-slate-600 dark:bg-slate-900 dark:text-stone-100"
              />
              <PrimaryButton tone="soft" onClick={handleSetPin} className="!px-4 !py-2 !text-sm">
                Lưu mã PIN
              </PrimaryButton>
              {settings.parentPinHash && (
                <button
                  type="button"
                  onClick={clearParentPin}
                  className="text-sm font-semibold text-stone-400 underline dark:text-stone-500"
                >
                  Bỏ mã PIN, dùng Nhấn giữ
                </button>
              )}
            </div>
            {pinError && <p className="text-sm font-semibold text-rose-500">{pinError}</p>}
          </div>
        )}
      </Card>

      <Card>
        <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">🗣️ Giọng đọc</h3>
        <p className="mb-3 text-sm text-stone-500 dark:text-stone-300">
          Ứng dụng dùng giọng đọc có sẵn của thiết bị (miễn phí). Nếu thiếu giọng, bài học vẫn hiển thị chữ để bố mẹ đọc cùng bé.
        </p>
        <ul className="mb-3 flex flex-col gap-1 text-sm text-stone-600 dark:text-stone-200">
          <li>Tiếng Việt: {VOICE_LABEL[voiceStatus('vi-VN')]}</li>
          <li>Tiếng Anh: {VOICE_LABEL[voiceStatus('en-US')]}</li>
        </ul>
        {(voiceStatus('vi-VN') === 'missing' || voiceStatus('en-US') === 'missing') && (
          <div className="rounded-2xl bg-stone-50 p-3 text-xs text-stone-500 dark:bg-slate-700/60 dark:text-stone-300">
            <p className="mb-1 font-semibold">Cách thêm giọng đọc:</p>
            <p>• Windows: Cài đặt → Thời gian và ngôn ngữ → Giọng nói → Thêm giọng nói.</p>
            <p>• Android: Cài đặt → Hỗ trợ tiếp cận → Chuyển văn bản thành giọng nói → tải dữ liệu giọng nói.</p>
            <p>• iPhone/iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói.</p>
            <p>Sau khi cài, mở lại ứng dụng.</p>
          </div>
        )}
      </Card>

      {FEATURES.cloudAI ? (
        <Card>
          <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">🤖 Trợ lý AI trực tuyến</h3>
          <p className="mb-3 text-sm text-stone-500 dark:text-stone-300">
            Mặc định tắt. Khi bật, Góc phụ huynh có thể nhận gợi ý dựa trên số liệu tổng hợp theo tuần (không gửi tên, lịch sử chi
            tiết hay giọng nói của bé). Dịch vụ này có thể phát sinh chi phí API cho đơn vị triển khai. Ứng dụng vẫn hoạt động bình
            thường nếu tắt hoặc khi lỗi mạng.
          </p>
          <ToggleSwitch checked={settings.aiEnabled} onChange={toggleAI} label="Bật trợ lý AI trực tuyến" />
        </Card>
      ) : (
        <Card>
          <h3 className="mb-1 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">🤖 Trợ lý học tập</h3>
          <p className="text-sm text-stone-500 dark:text-stone-300">
            Phiên bản này chạy hoàn toàn ngoại tuyến: gợi ý và nhận xét được tạo ngay trên thiết bị, không cần API key, không phát
            sinh chi phí và không gửi dữ liệu của bé ra ngoài.
          </p>
        </Card>
      )}
    </div>
  );
}
