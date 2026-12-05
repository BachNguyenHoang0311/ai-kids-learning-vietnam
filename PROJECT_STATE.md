# PROJECT_STATE.md — AI Kids Learning Vietnam

_Cập nhật: 2026-12-05 — Phase 1 hoàn thành; Phase 2 (Learning MVP) phần lõi hoàn thành: lớp curriculum + giáo án 14 ngày theo chương trình lớp 1 chuẩn; deploy GitHub Pages._
Đọc file này trước khi làm việc tiếp, để không phá vỡ kiến trúc hiện có.

## 1. Mục tiêu và nguyên tắc

- Học sinh lớp 1 Việt Nam (6–7 tuổi). Ba môn: Toán, Tiếng Việt, Tiếng Anh. Mặc định 30 phút/ngày.
- **Bắt buộc:** chạy đầy đủ không cần API key, không phát sinh chi phí, không gửi dữ liệu của trẻ ra ngoài.
- Tái sử dụng tối đa (game engine, TTS, tracing, rewards, achievements, Parent Dashboard, progress, PWA).
  Không rewrite. Không over-engineering. Chỉ thêm dependency khi thật cần.
- Nội dung không sao chép SGK. Nội dung do AI sinh phải được người kiểm duyệt trước khi vào ngân hàng bài học.

## 2. Kế hoạch triển khai (đã cập nhật theo quyết định ngày 2026-12-04)

| Phase | Nội dung | Trạng thái |
|---|---|---|
| **1. Working Application** | Repo mới sạch, gỡ dữ liệu cá nhân, Việt hóa UI, cấu hình 3 môn, tắt API trả phí, test harness | ✅ Hoàn thành |
| 2. Learning MVP | Curriculum layer (độc lập engine, baseline Kết nối tri thức, đổi bằng config); nội dung 14 ngày × 3 môn; Daily Plan 30 phút; tracing chữ tiếng Việt (Ă Â Đ Ê Ô Ơ Ư + dấu thanh); Toán lớp 1 (số đến 100, so sánh, +/− không nhớ, hình khối, đo độ dài, xem giờ) | ⏳ Tiếp theo |
| 3. Adaptive Learning | Mastery theo kỹ năng; ôn tập câu sai; điều chỉnh độ khó (rule-based); báo cáo phụ huynh | ⏳ |
| 4. Testing & Deployment | Precache offline toàn bộ; test thiết bị desktop/mobile/tablet; test vi/en; test không API key; hướng dẫn deploy | ⏳ (hướng dẫn deploy đã có bản nháp) |

Ma trận yêu cầu (Existing / Modify / New / Defer): giữ như bản audit; Phase 1 đã chuyển các mục
"Việt hóa", "3 môn", "tắt API trả phí", "gỡ dữ liệu cá nhân" sang hoàn thành.

## 3. Kiến trúc (kế thừa từ upstream, không đổi)

React 19 + TypeScript + Vite 6 + Tailwind 4 + React Router 7. Không backend. State qua React Context,
lưu `localStorage` (khóa `akv.*`). Game engines trong `src/components/activities/` nhận dữ liệu qua props
(FlashCard, FindIt, Memory, Puzzle, Sorting, Tracing, Coloring, DrawingCanvas). Các hub (`src/pages/*Hub.tsx`)
ghép engine + dữ liệu (`src/data/*`). Builder vòng chơi được `export` để Game Center tái dùng.
Providers gom trong `src/AppProviders.tsx` (dùng chung cho app và test).

## 4. Quyết định kỹ thuật Phase 1

| # | Quyết định | Lý do |
|---|---|---|
| D1 | Repo mới (`git init`), không mang history upstream | History chứa ~236 MB ảnh cá nhân |
| D2 | Hindi + Explore "Ấn Độ" ẩn bằng `FEATURES.legacyHindi` (mặc định tắt), giữ code | Quyết định của chủ dự án |
| D3 | Việt hóa **trực tiếp trong code**, không thêm thư viện i18n | UI chỉ cần tiếng Việt; tránh over-engineering. Nếu sau này cần đổi ngôn ngữ UI → tách dictionary |
| D4 | Môn Tiếng Anh: nội dung + giọng đọc giữ tiếng Anh, lời nhắc hiển thị song ngữ | Trẻ lớp 1 chưa đọc được hướng dẫn tiếng Anh |
| D5 | Explore: tên + mô tả tiếng Việt, từ tiếng Anh làm chú thích phụ | Vừa Việt hóa vừa hỗ trợ từ vựng tiếng Anh. Thêm chủ đề "Việt Nam" |
| D6 | `normalizeProgress()` cho mọi lần đọc/ghi/import progress | `useLocalStorage` không merge default → bản lưu cũ thiếu subject mới sẽ crash |
| D7 | TTS: chọn giọng đúng ngôn ngữ (ưu tiên giọng on-device); nếu thiết bị **không có** giọng → im lặng + hiển thị `VoiceNotice` | Tránh đọc tiếng Việt bằng giọng tiếng Anh (sai phát âm). Chữ luôn hiển thị làm fallback |
| D8 | AI: `OfflineProvider` (mặc định), `CloudAIProvider` (tùy chọn), `LocalAIProvider` (stub Ollama/OpenAI-compatible) | Theo yêu cầu kiến trúc AI mở rộng |
| D9 | Cloud AI cần opt-in 3 lớp: build `VITE_FEATURE_CLOUD_AI=true` + phụ huynh bật + server `CLOUD_AI_ENABLED=true` & `AI_API_KEY` | Một API key "lạc" không thể gây chi phí |
| D10 | Thêm Vitest + Testing Library + jsdom (devDependencies) | Cần test tự động; không ảnh hưởng bundle |
| D11 | Nâng `react-router-dom` lên 7.18.7, `vitest` lên 4.x | `npm audit`: 0 lỗ hổng |
| D12 | Manifest `orientation: any`, `lang: vi` | Tablet xoay ngang được |
| D13 | 3 kiểu build (`src/config/runtime.ts`): gốc domain (BrowserRouter), GitHub Pages (`--mode pages`: base `/ai-kids-learning-vietnam/` + HashRouter), standalone 1 file (`--mode standalone`) | Pages không có SPA fallback; HashRouter tránh 404 khi tải lại. Standalone mở bằng double-click |
| D14 | Đường dẫn manifest/SW tương đối; SW precache toàn bộ `assets/` (danh sách sinh lúc build), tên cache = hash | Offline đầy đủ trên điện thoại; mỗi deploy tự làm mới cache |
| D16 | Cờ build (`VITE_HASH_ROUTER`, `VITE_STANDALONE`) đặt bằng `define` trong `vite.config.ts`, không dùng file `.env.*` | `.gitignore` loại `.env.*` → bản CI đầu tiên thiếu hash router, mở link gốc ra "Không tìm thấy trang". Đã sửa và kiểm thử lại với đúng các file có trong git |
| D15 | Host: GitHub Pages qua GitHub Actions (test → build → deploy). Repo public | Miễn phí, https, không cần tài khoản dịch vụ khác. Pages miễn phí yêu cầu repo public |

## 5. Audit phụ thuộc chi phí / dịch vụ ngoài

| Thành phần | Gọi ra ngoài? | Chi phí | Trạng thái mặc định |
|---|---|---|---|
| `CloudAIProvider` → `/api/ai` → `api.anthropic.com` | Có | **Trả phí theo token** | Tắt (D9). Lưu ý: upstream không có màn hình nào gọi `useAI()`; chỉ có công tắc |
| Web Speech API (TTS) | Tùy trình duyệt: một số giọng là giọng online (vd. giọng "Google" trên Chrome desktop) gửi **nội dung bài học** đến nhà cung cấp trình duyệt | Miễn phí | Bật. Ưu tiên giọng on-device. Không đọc tên trẻ |
| Font (@fontsource) | Không (đóng gói cùng app) | — | — |
| Service worker | Chỉ cùng origin | — | — |
| Analytics / tracking / quảng cáo | Không có | — | — |

## 6. File thay đổi trong Phase 1

**Mới:** `src/config/features.ts`, `src/utils/migrations.ts`, `src/utils/speech.ts`, `src/data/vietnameseContent.ts`,
`src/pages/VietnameseHub.tsx`, `src/components/ui/VoiceNotice.tsx`, `src/AppProviders.tsx`,
`src/services/ai/LocalAIProvider.ts` (stub), `src/test/*`, `*.test.ts`, `.env.example`, `NOTICE.md`, `docs/DEPLOYMENT.md`.

**Đổi tên:** `services/ai/LocalAIProvider.ts` (cũ, offline) → `OfflineProvider.ts`; `RemoteAIProvider.ts` → `CloudAIProvider.ts`;
kiểu `KashikaProfile` → `ChildProfile`.

**Xóa:** trang thư viện ảnh cá nhân (`/gallery` chuyển hướng về Xưởng vẽ), `public/gallery/`, `public/profile/`, `Images/`.

**Sửa (Việt hóa + logic):** `App.tsx`, `main.tsx`, `types/index.ts`, `data/constants.ts`, `data/exploreContent.ts`,
`data/mathsContent.ts`, `data/tracingContent.ts`, `data/achievementsContent.ts`, `data/gamesContent.ts`, `data/artContent.ts`,
`data/languageContent.ts` (nhãn chủ đề), tất cả contexts liên quan (Progress, Sound, AI, Achievements, Rewards),
tất cả hub pages, `components/activities/*`, `components/parent/*`, `components/ui/*`, `components/navigation/*`,
`utils/index.ts`, `utils/parentInsights.ts`, `utils/dataBackup.ts`, `index.html`, `public/manifest.webmanifest`,
`public/sw.js`, `api/ai.ts`, `vite.config.ts`, `package.json`.

## 7. Kết quả kiểm thử Phase 1

| Kiểm tra | Kết quả |
|---|---|
| `npm run typecheck` | ✅ |
| `npm test` — 6 file, 51 test | ✅ (migration, chọn giọng, nội dung tiếng Việt, cấu hình mặc định/AI, smoke test 27 route + chuyển hướng + bản lưu cũ, privacy) |
| `npm run build` | ✅ bundle chính 335 kB (gzip 105 kB); VietnameseHub tách chunk 6 kB |
| `npm audit` | ✅ 0 lỗ hổng |
| `vite preview` + curl các route chính, manifest, sw, icon | ✅ 200; `dist/` không chứa ảnh .jpg |
| Chrome headless (390×844, 1024×768, 1280×800): Trang chủ, Học, Tiếng Việt, flashcard, Chữ và hình, Toán, Góc phụ huynh | ✅ hiển thị đúng dấu tiếng Việt, không lỗi JS |
| Mô phỏng GitHub Pages (subpath) + Chrome: SW activated, cache 57 file, **tắt mạng** → 12 màn chính đều mở được | ✅ |
| Standalone qua `file://`: điều hướng, game, Góc phụ huynh, lưu dữ liệu sau reload | ✅ |

Test privacy (`src/test/privacy.test.ts`) chặn việc vô tình đưa lại tên/ảnh/ngày sinh của chủ repo gốc.

## 8. Hạn chế còn tồn tại

- Nội dung Toán vẫn ở mức làm quen (số 1–10, cộng/trừ trong phạm vi 5) → Phase 2 bổ sung chuẩn lớp 1.
- Tiếng Việt mới có 29 chữ cái, nhận diện chữ, chữ–hình, 5 chủ đề từ vựng; chưa có âm ghép, vần, dấu thanh, tracing chữ tiếng Việt → Phase 2.
- Chưa có Daily Plan, mastery theo kỹ năng, ôn câu sai → Phase 2–3.
- Giọng đọc phụ thuộc thiết bị; chưa có file audio thu sẵn. Chưa test trên thiết bị thật (Android/iOS/Windows).
- Tên một số chữ cái khi đọc (vd. "ca" cho k, "quờ" cho q, "i dài" cho y) theo cách gọi phổ biến; cần giáo viên xác nhận theo bộ sách được chọn.
- Lịch sử hoạt động cũ (nếu có) vẫn hiển thị nhãn tiếng Anh do được lưu dạng text; bản cài mới không bị ảnh hưởng.
- `HindiHub.tsx` và dữ liệu Hindi giữ nguyên tiếng Hindi/Anh (đang ẩn).

## 10. Phase 2 — Giáo án lớp 1 chuẩn (2026-12-05)

**Nguồn thứ tự bài (đã tra cứu, đối chiếu ≥2 nguồn):**
- Tiếng Việt 1 — Kết nối tri thức, Tập 1: Bài 1 A a · 2 B b, dấu huyền · 3 C c, dấu sắc · 4 E e Ê ê · 5 Ôn tập · 6 O o, dấu hỏi · 7 Ô ô, dấu nặng · 8 D d Đ đ · 9 Ơ ơ, dấu ngã · 10 Ôn tập · 11 I i K k · 12 H h L l · 13 U u Ư ư · 14 Ch ch Kh kh.
- Toán 1 — Kết nối tri thức, Chủ đề 1: Tiết học đầu tiên · Bài 1 Các số 0–5 · Bài 2 Các số 6–10 · Bài 3 Nhiều hơn, ít hơn, bằng nhau · Bài 4 So sánh số.
- Tiếng Anh 1 — Chương trình Làm quen tiếng Anh lớp 1–2 (tự chọn, 70 tiết/năm ≈ 2 tiết/tuần), theo Tiếng Anh 1 Global Success: Unit 1 (B: ball, bike, book), Unit 2 (C: cake, car, cat, cup). App đi đúng nhịp trường (14 ngày ≈ 3 tuần ≈ 2 unit), không học vượt.

**Kiến trúc:** `src/curriculum/` — dữ liệu giáo án khai báo (`types.ts`), độc lập game engine; `activityBuilders.tsx` chuyển khai báo → FlashCard/FindIt/Tracing có sẵn (không sửa engine). Đổi bộ sách: thêm thư mục dữ liệu + đăng ký trong `curriculum/index.ts`, build với `VITE_CURRICULUM=<id>`.

**Quy tắc kế hoạch (rule-based, `plan.ts`):** mỗi ngày 3 bài (TV ~12', Toán ~10', TA ~8' = 30'); ngày xong khi đủ hoạt động 3 môn; ngày tiếp theo tự mở vào ngày lịch sau; ngày bỏ lỡ không mất bài; phụ huynh có thể mở sớm / học lại từ đầu (tab Giáo án).

**Bản quyền và kiểm duyệt:** chỉ theo THỨ TỰ bài của sách; mọi tiếng, từ, câu, bài tập do dự án biên soạn. Nội dung soạn với hỗ trợ của AI → `reviewStatus: 'draft'`, hiển thị cảnh báo "chưa được giáo viên duyệt" trong Góc phụ huynh cho đến khi có người duyệt.

**Kiểm thử tự động:** test bắt buộc mỗi bài Tiếng Việt chỉ dùng chữ cái + dấu thanh đã học tới bài đó; mỗi hoạt động của 14 ngày sinh vòng chơi hợp lệ (chạy 25 lần/hoạt động vì có ngẫu nhiên); đáp án Toán đúng (dấu >,<,=; lớn/bé; liền trước/sau); bài nghe tiếng Anh không lộ đáp án; luật tiến ngày; UI chơi một bài theo từng bước và lưu tiến độ.

**Lỗi phát hiện nhờ test:** engine gọi `onComplete` rồi `onClose` cùng một nhịp → đọc state cũ làm thoát bài thay vì sang bước tiếp. Sửa bằng `useRef`.

**Hạn chế còn lại Phase 2:** tô chữ thường tiếng Việt chưa có (engine chỉ có path chữ hoa) — tạm dùng tô nét cơ bản + chữ số; nội dung cần giáo viên duyệt; chỉ 14 ngày đầu; giáo án chưa nằm trong bản sao lưu Xuất/Nhập dữ liệu.

## 9. Trạng thái phase

```
Phase 1: COMPLETED   (2026-12-04)
Phase 2: CORE COMPLETED (2026-12-05) — 14-day KNTT plan; pending: lowercase VN tracing, teacher review
Phase 3: NOT STARTED
Phase 4: NOT STARTED (DEPLOYMENT.md draft available)
```
