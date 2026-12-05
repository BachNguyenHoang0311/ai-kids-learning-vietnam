import { BookOpen, Gamepad2, Palette, Compass } from 'lucide-react';
import { FEATURES } from '../config/features';
import type {
  AreaDef,
  AreaId,
  AppSettings,
  GardenStageDef,
  ChildProfile,
  ModuleDef,
  ProgressState,
  RewardsState,
  SubjectProgress,
} from '../types';

/** Change the mascot's name any time — every screen reads it from here. */
export const MASCOT_NAME = 'Bubu';

export const AREAS: AreaDef[] = [
  {
    id: 'learn',
    label: 'Học',
    tagline: 'Tiếng Việt, Toán và Tiếng Anh',
    Icon: BookOpen,
    card: 'bg-sky-50 hover:bg-sky-100 dark:bg-slate-800 dark:hover:bg-slate-700',
    badge: 'bg-sky-400',
  },
  {
    id: 'play',
    label: 'Chơi',
    tagline: 'Xếp hình, trò chơi và thử thách vui',
    Icon: Gamepad2,
    card: 'bg-orange-50 hover:bg-orange-100 dark:bg-slate-800 dark:hover:bg-slate-700',
    badge: 'bg-orange-400',
  },
  {
    id: 'create',
    label: 'Sáng tạo',
    tagline: 'Vẽ, tô màu và âm nhạc',
    Icon: Palette,
    card: 'bg-violet-50 hover:bg-violet-100 dark:bg-slate-800 dark:hover:bg-slate-700',
    badge: 'bg-violet-400',
  },
  {
    id: 'explore',
    label: 'Khám phá',
    tagline: 'Con vật, thiên nhiên và thế giới',
    Icon: Compass,
    card: 'bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700',
    badge: 'bg-emerald-400',
  },
];

/** Modules hidden behind a feature flag. Filtered out of MODULES_BY_AREA below. */
const LEGACY_MODULE_IDS = new Set(['hindi', 'india']);

const ALL_MODULES_BY_AREA: Record<AreaId, ModuleDef[]> = {
  learn: [
    { id: 'vietnamese', label: 'Tiếng Việt', emoji: '📖', teaser: 'Chữ cái, âm, vần và từ ngữ', path: '/learn/vietnamese' },
    { id: 'maths', label: 'Toán', emoji: '🔢', teaser: 'Đếm số, so sánh, cộng trừ và hình học', path: '/learn/maths' },
    { id: 'english', label: 'Tiếng Anh', emoji: '🔤', teaser: 'Chữ cái, từ vựng và phát âm', path: '/learn/english' },
    { id: 'writing', label: 'Luyện viết', emoji: '✍️', teaser: 'Tô nét, chữ cái và chữ số', path: '/learn/writing' },
    { id: 'hindi', label: 'Tiếng Hindi', emoji: '🇮🇳', teaser: 'Nội dung cũ (đang ẩn)', path: '/learn/hindi' },
    { id: 'stories', label: 'Truyện kể', emoji: '📚', teaser: 'Truyện đọc cùng bé — sắp có!' },
  ],
  play: [
    { id: 'puzzles', label: 'Xếp hình', emoji: '🧩', teaser: 'Ghép những bức tranh vui', path: '/play/games' },
    { id: 'memory', label: 'Lật thẻ trí nhớ', emoji: '🃏', teaser: 'Lật thẻ và tìm cặp giống nhau', path: '/play/games' },
    { id: 'matching', label: 'Trò chơi ghép đôi', emoji: '🔗', teaser: 'Ghép màu sắc, hình dạng và hơn thế nữa', path: '/play/games' },
    { id: 'logic', label: 'Trò chơi tư duy', emoji: '🧠', teaser: 'Ghép, phân loại và sắp xếp theo thứ tự', path: '/play/logic' },
  ],
  create: [
    { id: 'drawing', label: 'Vẽ và tô màu', emoji: '🎨', teaser: 'Vẽ, tô màu, dán hình và ghép hình', path: '/create/drawing' },
    { id: 'music', label: 'Âm nhạc', emoji: '🎵', teaser: 'Chơi đàn, gõ trống và vỗ theo nhịp', path: '/create/music' },
  ],
  explore: [
    { id: 'animals', label: 'Động vật', emoji: '🐘', teaser: 'Làm quen với các con vật', path: '/explore/animals' },
    { id: 'vehicles', label: 'Phương tiện', emoji: '🚗', teaser: 'Ô tô, tàu hỏa, máy bay…', path: '/explore/vehicles' },
    { id: 'nature', label: 'Thiên nhiên', emoji: '🌳', teaser: 'Cây cối, hoa lá, mặt trời và mặt trăng', path: '/explore/nature' },
    { id: 'weather', label: 'Thời tiết', emoji: '🌦️', teaser: 'Nắng, mưa và bốn mùa', path: '/explore/weather' },
    { id: 'body', label: 'Cơ thể em', emoji: '🧍', teaser: 'Mắt, tai, tay và nhiều nữa', path: '/explore/body' },
    { id: 'jobs', label: 'Nghề nghiệp', emoji: '👨‍🚒', teaser: 'Bác sĩ, thầy cô, lính cứu hỏa…', path: '/explore/jobs' },
    { id: 'food', label: 'Thức ăn', emoji: '🍎', teaser: 'Hoa quả và rau củ', path: '/explore/food' },
    { id: 'vietnam', label: 'Việt Nam', emoji: '🇻🇳', teaser: 'Lá cờ, lễ hội và những nơi đẹp', path: '/explore/vietnam' },
    { id: 'india', label: 'Ấn Độ', emoji: '🇮🇳', teaser: 'Nội dung cũ (đang ẩn)', path: '/explore/india' },
    { id: 'world', label: 'Thế giới', emoji: '🌎', teaser: 'Các nước và lá cờ', path: '/explore/world' },
    { id: 'space', label: 'Vũ trụ', emoji: '🚀', teaser: 'Mặt trời, mặt trăng và các hành tinh', path: '/explore/space' },
    { id: 'science', label: 'Khoa học vui', emoji: '🔬', teaser: 'Ngày và đêm, nóng và lạnh…', path: '/explore/science' },
  ],
};

export const MODULES_BY_AREA: Record<AreaId, ModuleDef[]> = Object.fromEntries(
  (Object.keys(ALL_MODULES_BY_AREA) as AreaId[]).map((area) => [
    area,
    ALL_MODULES_BY_AREA[area].filter((m) => FEATURES.legacyHindi || !LEGACY_MODULE_IDS.has(m.id)),
  ])
) as Record<AreaId, ModuleDef[]>;

export const GARDEN_STAGES: GardenStageDef[] = [
  { stage: 'seed', minStars: 0, label: 'Hạt mầm', emoji: '🌱' },
  { stage: 'sprout', minStars: 3, label: 'Chồi non', emoji: '🌿' },
  { stage: 'flower', minStars: 7, label: 'Bông hoa xinh', emoji: '🌸' },
  { stage: 'butterfly', minStars: 13, label: 'Vườn bướm', emoji: '🦋' },
  { stage: 'tree', minStars: 21, label: 'Cây lớn', emoji: '🌳' },
];

export const MASCOT_PHRASES = {
  greeting: [`Chào bạn! Mình là ${MASCOT_NAME}! 👋`, 'Xin chào! Rất vui được gặp bạn! ☀️', 'Cùng học và chơi nào! 🎉'],
  encourage: ['Mình cùng chơi nhé! 🎉', 'Bạn làm được mà! 💪', 'Nhiều điều vui đang chờ! ✨'],
  success: ['Tuyệt vời! ⭐', 'Giỏi quá! 🎊', 'Bạn làm đúng rồi! 🌟'],
  retry: ['Mình thử lại nhé! 😊', 'Sắp đúng rồi! 🌼', 'Cố lên nào! 🌈'],
} as const;

export const STORAGE_KEYS = {
  profile: 'akv.profile.v1',
  settings: 'akv.settings.v1',
  rewards: 'akv.rewards.v1',
  progress: 'akv.progress.v1',
  gallery: 'akv.gallery.v1',
  activityLog: 'akv.activityLog.v1',
  session: 'akv.session.v1',
  achievements: 'akv.achievements.v1',
  plan: 'akv.plan.v1',
};

/** Reward events older than this are dropped from history so localStorage stays small. */
export const REWARD_HISTORY_LIMIT = 150;
/** Activity History (Parent Mode) keeps at most this many recent entries. */
export const ACTIVITY_LOG_LIMIT = 200;
/** Soft daily star cap used by the anti-farming guard — generous, but not infinite. */
export const DAILY_STAR_CAP = 60;
/** Minimum time between two star awards, so rapid double-taps can't double-reward. */
export const STAR_AWARD_COOLDOWN_MS = 900;
/** How many days of `SessionState.daily` are kept for the weekly summary. */
export const SESSION_HISTORY_DAYS = 14;

/** Generic default — parents can set the child's name and birthday in Parent Zone → Settings.
 * No real person's name or birthday ships with the app. */
export const DEFAULT_PROFILE: ChildProfile = {
  name: 'Bé',
  birthday: '',
};

export const DEFAULT_SETTINGS: AppSettings = {
  soundOn: true,
  musicOn: false,
  nightMode: false,
  parentGateMode: 'hold',
  aiEnabled: false,
};

export const DEFAULT_REWARDS: RewardsState = {
  stars: 0,
  visitedAreas: [],
  history: [],
};

const DEFAULT_SUBJECT_PROGRESS: SubjectProgress = {
  activitiesCompleted: 0,
  correctAnswers: 0,
  attempts: 0,
  level: 'beginner',
  lastPlayed: null,
};

export const DEFAULT_PROGRESS: ProgressState = {
  vietnamese: { ...DEFAULT_SUBJECT_PROGRESS },
  english: { ...DEFAULT_SUBJECT_PROGRESS },
  hindi: { ...DEFAULT_SUBJECT_PROGRESS },
  maths: { ...DEFAULT_SUBJECT_PROGRESS },
  logic: { ...DEFAULT_SUBJECT_PROGRESS },
  writing: { ...DEFAULT_SUBJECT_PROGRESS },
  art: { ...DEFAULT_SUBJECT_PROGRESS },
  music: { ...DEFAULT_SUBJECT_PROGRESS },
  games: { ...DEFAULT_SUBJECT_PROGRESS },
  explore: { ...DEFAULT_SUBJECT_PROGRESS },
};
