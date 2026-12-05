# AI Kids Learning Vietnam — Bé vui học lớp 1

Ứng dụng học tập cho học sinh lớp 1 (6–7 tuổi) tại Việt Nam: **Tiếng Việt, Toán, Tiếng Anh**,
kèm trò chơi, luyện viết, vẽ, âm nhạc, khám phá, phần thưởng và Góc phụ huynh.

- **Miễn phí, không cần API key**, không phát sinh chi phí khi trẻ học.
- **Chạy ngoại tuyến (PWA)**: desktop, điện thoại, máy tính bảng.
- **Dữ liệu ở lại trên thiết bị** (localStorage). Không gửi dữ liệu của trẻ ra ngoài.
- Giọng đọc dùng Web Speech API có sẵn của thiết bị, có thông báo khi thiết bị thiếu giọng.

## Dùng ngay

- **Điện thoại / máy tính bảng / máy tính:** mở https://bachnguyenhoang0311.github.io/ai-kids-learning-vietnam/
  rồi chọn *Thêm vào màn hình chính* (Android: menu ⋮; iPhone/iPad: Safari → Chia sẻ). Sau lần mở đầu tiên app chạy được khi không có mạng.
- **Không cần mạng, không cần cài:** `npm run build:standalone` → mở `dist-standalone/index.html` bằng double-click.

## Chạy local

Yêu cầu: Node.js 20+ (đã kiểm thử với Node 22).

```bash
npm ci --legacy-peer-deps   # lucide-react chưa khai báo peer React 19
npm run dev                 # http://localhost:5173
npm run check               # typecheck + test + production build
npm run preview             # chạy bản build production
npm run build:pages         # bản cho GitHub Pages (subpath + hash router)
npm run build:standalone    # 1 file HTML chạy offline
```

## Cấu hình (tùy chọn)

Mặc định không cần biến môi trường nào. Xem `.env.example`:

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `VITE_FEATURE_LEGACY_HINDI` | `false` | Hiện lại môn Hindi và chủ đề Ấn Độ từ dự án gốc |
| `VITE_FEATURE_CLOUD_AI` | `false` | Hiện công tắc trợ lý AI trực tuyến trong Góc phụ huynh |
| `CLOUD_AI_ENABLED`, `AI_API_KEY` | trống | Phía server `/api/ai`. Phải đặt **cả hai** thì mới gọi API trả phí |

## Tài liệu

- `PROJECT_STATE.md` — kế hoạch, quyết định kỹ thuật, tiến độ theo phase, kết quả test, hạn chế.
- `docs/DEPLOYMENT.md` — hướng dẫn push GitHub và triển khai miễn phí.
- `NOTICE.md` — nguồn gốc mã nguồn và giấy phép.

## Giấy phép

MIT — xem `LICENSE`. Dự án được phát triển từ một dự án mã nguồn mở theo giấy phép MIT
(xem `NOTICE.md`). Nội dung học tập được biên soạn mới, không sao chép sách giáo khoa.
