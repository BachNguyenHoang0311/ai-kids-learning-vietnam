# Hướng dẫn push và triển khai (miễn phí)

Ứng dụng là một trang tĩnh (static SPA + PWA). Bản mặc định **không cần server, database hay API key**.

## 1. Kiểm tra trước khi đưa lên

```bash
npm ci --legacy-peer-deps
npm run check        # typecheck + toàn bộ test + build
```

Thư mục `dist/` là kết quả build cần triển khai.

## 2. Push lên GitHub

```bash
# Tạo repository trống trên GitHub (không thêm README/LICENSE để tránh conflict), rồi:
git remote add origin https://github.com/<org>/ai-kids-learning-vietnam.git
git push -u origin main
```

Repository này được khởi tạo mới, **không chứa Git history của dự án gốc** (nơi có ảnh cá nhân).
Không merge hoặc fetch history từ repository gốc.

## 3. Triển khai miễn phí — chọn một

### A. Vercel (khuyến nghị: đã có sẵn `vercel.json`)
1. Vercel → *Add New Project* → import repository.
2. Framework: **Vite**. Build command: `npm run build`. Output: `dist`.
3. Install command: `npm ci --legacy-peer-deps`.
4. **Không** đặt biến `CLOUD_AI_ENABLED` / `AI_API_KEY` → `/api/ai` luôn trả 404, không có chi phí.

### B. Netlify
- Build: `npm run build`, publish: `dist`, install: `npm ci --legacy-peer-deps`.
- Thêm file `public/_redirects` với dòng `/*  /index.html  200` để route SPA hoạt động khi tải lại trang.
- Thư mục `api/` (Vercel function) bị bỏ qua — không ảnh hưởng.

### C. Cloudflare Pages
- Build: `npm run build`, output: `dist`.
- Đặt biến môi trường `NPM_FLAGS=--legacy-peer-deps`.
- SPA fallback: Cloudflare Pages tự phục vụ `index.html` khi không có `404.html`.

### D. GitHub Pages
Có thể dùng, nhưng cần cấu hình `base` trong `vite.config.ts` và fallback `404.html` cho SPA.
Service worker đang giả định app chạy ở thư mục gốc `/`. Nên dùng A/B/C cho đơn giản.

## 4. Kiểm tra sau khi triển khai

- Mở trang trên điện thoại → *Thêm vào màn hình chính* → mở lại khi tắt mạng.
- Góc phụ huynh → Cài đặt → **Giọng đọc**: kiểm tra Tiếng Việt và Tiếng Anh đều "Có sẵn".
- Góc phụ huynh → Cài đặt → **Trợ lý học tập**: phải ghi "chạy hoàn toàn ngoại tuyến".

## 5. Lưu ý offline (đến hết Phase 1)

Service worker cache app shell ngay lần đầu, còn các màn học khác chỉ được cache **sau khi đã mở
ít nhất một lần khi có mạng**. Precache toàn bộ thuộc Phase 4 (xem `PROJECT_STATE.md`).
