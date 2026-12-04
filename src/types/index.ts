import type { LucideIcon } from 'lucide-react';

/** The four "coming soon" category areas built in Phase 2. Rewards is a real page, not a category. */
export type AreaId = 'learn' | 'play' | 'create' | 'explore';

/** Names of the short generated sound effects the app can play. */
export type SoundName = 'tap' | 'gentle' | 'success' | 'welcome' | 'sparkle';

/** Stylized synthesized creature sounds — not real recordings — used by the Guess-the-Sound game and Explore animal cards. */
export type CreatureSoundKind = 'cow' | 'dog' | 'cat' | 'duck' | 'sheep' | 'chicken';

/** The child's garden grows through these stages as stars are earned. */
export type GardenStage = 'seed' | 'sprout' | 'flower' | 'butterfly' | 'tree';

export interface ChildProfile {
  name: string;
  /** ISO date string (yyyy-mm-dd), or '' when the parent hasn't set one. */
  birthday: string;
}

/** How Parent Mode is protected. 'hold' (default, no setup) is the original 3-second hold gate. */
export type ParentGateMode = 'hold' | 'pin' | 'question';

export interface AppSettings {
  soundOn: boolean;
  musicOn: boolean;
  nightMode: boolean;
  /** Phase 9: how the Parent Zone gate behaves. Defaults to 'hold' so existing installs are unaffected. */
  parentGateMode: ParentGateMode;
  /** A locally-hashed (never plaintext) parent PIN. Only used when parentGateMode === 'pin'. */
  parentPinHash?: string;
  /** Phase 10: the AI assistant is opt-in and off until a parent explicitly enables it. */
  aiEnabled: boolean;
}

/** A single earned-star event, kept so Parent Mode can show *why* stars were awarded. */
export interface RewardLogEntry {
  id: string;
  amount: number;
  reason: string;
  subject?: Subject;
  /** ISO date string */
  timestamp: string;
}

export interface RewardsState {
  stars: number;
  /** Areas where the one-time "curiosity star" has already been awarded. */
  visitedAreas: AreaId[];
  /** Most recent reward events, newest first. Capped so localStorage stays small. */
  history: RewardLogEntry[];
}

// ---------------------------------------------------------------------------
// Phase 9: activity history, learning time, and the achievement engine
// ---------------------------------------------------------------------------

export type ActivityLogKind = 'completed' | 'visited' | 'discovery' | 'attempted';

export interface ActivityLogEntry {
  id: string;
  kind: ActivityLogKind;
  /** Short, friendly label shown in Activity History, e.g. "English Alphabet". */
  label: string;
  subject?: Subject;
  area?: AreaId;
  stars?: number;
  /** ISO date string */
  timestamp: string;
}

/** Map of ISO date (yyyy-mm-dd) → approximate active minutes that day. */
export type DailyMinutesMap = Record<string, number>;

export interface SessionState {
  daily: DailyMinutesMap;
}

export type AchievementId =
  | 'first-star'
  | 'abc-explorer'
  | 'number-explorer'
  | 'little-artist'
  | 'first-tracing'
  | 'explorer'
  | 'game-explorer'
  | 'music-explorer';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  emoji: string;
  /** Bonus stars granted the moment this is unlocked (once, ever). */
  rewardStars: number;
}

export interface AchievementRecord {
  unlocked: boolean;
  /** ISO date string, or null if not yet unlocked. */
  unlockedAt: string | null;
}

export type AchievementsState = Record<AchievementId, AchievementRecord>;

export interface AreaDef {
  id: AreaId;
  label: string;
  tagline: string;
  Icon: LucideIcon;
  /** Tailwind classes for the card background */
  card: string;
  /** Tailwind classes for the icon badge background */
  badge: string;
}

export interface ModuleDef {
  id: string;
  label: string;
  emoji: string;
  teaser: string;
  /** When present, this module is "live" — CategoryPage links to it instead of showing a coming-soon card. */
  path?: string;
}

// ---------------------------------------------------------------------------
// Phase 3 + 4: subjects, progress tracking, and reusable content shapes
// ---------------------------------------------------------------------------

/** The learning subjects with progress tracking. Matches module ids in constants.ts. */
export type Subject = 'vietnamese' | 'english' | 'hindi' | 'maths' | 'logic' | 'writing' | 'art' | 'music' | 'games' | 'explore';

export type DifficultyLevel = 'beginner' | 'easy' | 'medium' | 'advanced';

export interface SubjectProgress {
  activitiesCompleted: number;
  correctAnswers: number;
  attempts: number;
  level: DifficultyLevel;
  /** ISO date string, or null if never played. */
  lastPlayed: string | null;
}

export type ProgressState = Record<Subject, SubjectProgress>;

/** A single letter/character used by English & Hindi flashcard, matching, and listening activities. */
export interface LetterCard {
  id: string;
  character: string;
  /** Lowercase form — English only. */
  secondary?: string;
  word: string;
  /** Roman-script pronunciation aid — Hindi only. */
  transliteration?: string;
  /** How the letter is read aloud in class (e.g. "bờ" for b) — Vietnamese only. */
  sound?: string;
  emoji: string;
  speechText: string;
  /** BCP-47 language code, e.g. "vi-VN", "en-US" or "hi-IN". */
  speechLang: string;
}

export interface VocabWord {
  id: string;
  word: string;
  emoji: string;
  speechLang: string;
}

export interface VocabCategory {
  id: string;
  label: string;
  emoji: string;
  words: VocabWord[];
}

export interface NumberCard {
  id: string;
  value: number;
  word: string;
  emoji: string;
}

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart';

export interface ShapeDef {
  id: string;
  kind: ShapeKind;
  name: string;
  /** Tailwind text-color class — also used as the shape's fill/background via currentColor. */
  colorClass: string;
}

export interface ColorDef {
  id: string;
  name: string;
  swatchClass: string;
}

export interface GardenStageDef {
  stage: GardenStage;
  minStars: number;
  label: string;
  emoji: string;
}

// ---------------------------------------------------------------------------
// Phase 5 + 6: tracing, drawing/coloring, stickers, and the gallery
// ---------------------------------------------------------------------------

export interface TraceItem {
  id: string;
  /** SVG path data for the simplified trace-stroke guide. */
  pathD: string;
  /** Large pale watermark character shown behind the guide so the true glyph is always visible, even though pathD is a simplified approximation rather than a real font outline. */
  referenceGlyph?: string;
  caption: string;
  speechText?: string;
  speechLang?: string;
}

export type DrawTool = 'pencil' | 'crayon' | 'brush' | 'eraser';

export interface Stroke {
  id: string;
  tool: DrawTool;
  color: string;
  width: number;
  points: { x: number; y: number }[];
}

export interface StickerPlacement {
  id: string;
  emoji: string;
  x: number;
  y: number;
  scale: number;
}

export interface Creation {
  strokes: Stroke[];
  stickers: StickerPlacement[];
}

export interface GalleryEntry {
  id: string;
  title: string;
  /** ISO date string */
  date: string;
  activityType: 'drawing' | 'coloring' | 'shapes' | 'stickers';
  creation: Creation;
  /** Only set for saved coloring pages, so the gallery can re-render the right outline + fills. */
  coloringPageId?: string;
  coloringFills?: Record<string, string>;
}

export interface ColoringRegion {
  id: string;
  d: string;
}

export interface ColoringPageDef {
  id: string;
  label: string;
  emoji: string;
  regions: ColoringRegion[];
  /** Fixed outline/detail lines drawn on top — never fillable (e.g. an eye or a smile). */
  detailD?: string;
}

// ---------------------------------------------------------------------------
// Phase 7 + 8: the Game Center catalog and the Explore World data model
// ---------------------------------------------------------------------------

export interface GameCatalogEntry {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export interface GameCategoryDef {
  id: string;
  label: string;
  emoji: string;
  games: GameCatalogEntry[];
}

/** A single discoverable fact-card in the Explore World — reuses FlashCardActivity for browsing. */
export interface ExploreItem {
  id: string;
  emoji: string;
  /** Vietnamese name — primary caption, read aloud in Vietnamese. */
  nameVi: string;
  /** Short Vietnamese fact shown under the name. */
  factVi: string;
  /** English word — secondary caption, doubles as English vocabulary. */
  nameEn: string;
  /** Legacy Hindi name, only shown when FEATURES.legacyHindi is on. */
  nameHi?: string;
  /** If set, tapping this item's flashcard also plays its synthesized creature sound. */
  soundKind?: CreatureSoundKind;
}

export interface ExploreGroup {
  id: string;
  label: string;
  emoji: string;
  items: ExploreItem[];
}

export interface ExploreCategoryDef {
  id: string;
  title: string;
  subtitle: string;
  groups: ExploreGroup[];
}

// ---------------------------------------------------------------------------
// Phase 10: AI assistant foundation (parent-controlled, off by default)
// ---------------------------------------------------------------------------

/** Small, non-identifying weekly counts — the only shape ever sent to a remote AI provider. */
export interface LearningSnapshot {
  activeDays: number;
  starsThisWeek: number;
  favoriteSubject: Subject | null;
  bySubject: Partial<Record<Subject, number>>;
}

export interface AIInsight {
  id: string;
  text: string;
  /** true when generated locally without any network call. */
  offline: boolean;
}
