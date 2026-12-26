# G06 — ĐO LƯỜNG & THEO DÕI KHÁCH HÀNG TIỀM NĂNG

## 1. Đã triển khai (trong mã, chạy được ngay, không cần ID)

`src/components/logistics/TrackEvents.astro` đẩy sự kiện vào `window.dataLayer`. **Không tải GA4/GTM, không gọi domain ngoài** (E2E xác nhận 0 request ra ngoài). Sự kiện **không chứa họ tên/SĐT/email** (E2E + test xác nhận).

| Sự kiện | Khi nào | Tham số |
|---|---|---|
| `call_click` | Bấm số hotline (hero, CTA, thanh mobile, trang kho/Bắc Ninh/liên hệ) | `link_location`, `route`, `page_path` |
| `zalo_click` | Bấm Zalo | như trên |
| `quote_cta_click` | Bấm "Yêu cầu báo giá" / "Báo giá" | như trên |
| `route_select` | Chọn kho trong form báo giá | `route` = `quang-chau` / `tham-quyen` / `khac` / `chua-ro` |
| `quote_form_start` | Bắt đầu nhập form | — |
| `quote_generate` | Tạo nội dung yêu cầu hợp lệ | `route`, `service` |
| `quote_send_zalo` / `quote_send_email` | Khách gửi yêu cầu qua Zalo / email | `route` |
| `register_click` | Đăng ký mã khách hàng (sang viporder.com.vn) | `link_location`, `route` |
| `tracking_click`, `portal_login_click` | Tra cứu vận đơn / đăng nhập cổng KH | `link_location` |
| `provider_site_click`, `email_click` | Sang website VIPORDER / bấm email | `link_location` |
| `video_extension_click` | Sang cổng Việt hóa video `video.vipgroup.com.vn` (VIPG-WEB-046; `video_hero`, `video_steps`) | `link_location` |
| `video_page_click` | Từ trang chủ vào `/viet-hoa-video/` (`home_teaser`) | `link_location` |

## 2. Việc owner làm để bật GA4 (OWNER ACTION)

1. Tạo GA4 property (múi giờ Việt Nam, VND) → Web stream `https://www.vipgroup.com.vn` → gửi **Measurement ID `G-…`**.
2. Đội phát triển: nạp `gtag.js` trong `BaseLayout.astro` + mở CSP `script-src`/`connect-src` cho `https://www.googletagmanager.com` và `https://*.google-analytics.com`; thêm banner đồng ý cookie nếu owner yêu cầu tuân thủ Nghị định 13/2023 về dữ liệu cá nhân (khuyến nghị: Consent Mode, mặc định từ chối quảng cáo).
3. Trong GA4: đánh dấu **sự kiện chính (key events)**: `quote_send_zalo`, `quote_send_email`, `call_click`, `zalo_click`.
4. Search Console: thêm property Domain, liên kết với GA4.

## 3. Các chỉ số còn lại theo yêu cầu — cần dữ liệu ngoài website

| Chỉ số | Nơi có dữ liệu thật | Cách nối |
|---|---|---|
| Khách gửi hàng lần đầu | Hệ thống VIPORDER / KHAIBAO9610 (mã KH mới) | Đối soát hàng tuần: mã KH mới có nguồn `vipgroup.com.vn` (đăng ký qua link có `utm_source=vipgroup`) |
| Khách phát sinh đơn | Cổng khachhang.viporder.com.vn | Báo cáo đơn theo mã KH, nối với nguồn đăng ký |
| Khách quay lại | Như trên (số đơn/mã KH theo tháng) | Báo cáo cohort tháng |

Đề xuất bước tiếp (cần owner duyệt — **không tự làm**): thêm `?utm_source=vipgroup&utm_medium=referral&utm_campaign=<trang>` vào các link đăng ký sang viporder.com.vn để VIPORDER ghi nhận nguồn (viporder.com.vn đã có trường "Ghi nhận nguồn đăng ký").

## 4. Đặc tả backend nhận lead (khi owner duyệt — chưa triển khai)

Hiện form **không gửi dữ liệu lên máy chủ** (khách tự gửi qua Zalo/email). Khi cần lưu lead tự động:

- Endpoint: Cloudflare Pages Function `POST /api/lead` (cùng origin → chỉ cần mở CSP `form-action 'self'`/`connect-src 'self'`).
- Chống spam: Cloudflare Turnstile (site key công khai, secret ở Cloudflare env — không vào repo), honeypot field ẩn, giới hạn tần suất theo IP (vd. 5/giờ), độ dài tối đa từng trường, chỉ nhận `application/json`.
- Lưu trữ: chuyển tiếp sang API lead của VIPORDER backend (FastAPI hiện có, `docs/REGISTRATION-FLOW.md` của repo viporder-com-vn) với idempotency key — **cần hợp đồng API đã xác minh**, không đoán endpoint. Không lưu dữ liệu khách trong Cloudflare KV lâu dài.
- CRM VIP GROUP: chỉ tích hợp qua interface/API được owner cung cấp; **không ghi trực tiếp vào DB CRM thật**.
- Thông báo: Zalo OA / email nội bộ khi có lead mới.
- Đồng ý xử lý dữ liệu cá nhân (checkbox + link chính sách) trước khi gửi.

## 5. VIPG-WEB-044 (14/12/2026) — ĐÃ GẮN GTM + ĐỒNG Ý COOKIE

- Owner tạo GA4 `G-ENV5VPLGFE` (tài sản vipgroup.com.vn) và GTM `GTM-M5JBZXB8`. Web **chỉ gắn GTM** (`src/components/Analytics.astro`); GA4 (và sau này Meta Pixel) cấu hình **bên trong GTM** → không đếm trùng, đổi thẻ không cần sửa web.
- Consent Mode v2: mặc định `denied` cả 4 loại trước khi tải `gtm.js`; banner "Từ chối / Đồng ý", lưu 12 tháng (`vipg_consent_v1`, localStorage); nút "Cài đặt cookie" ở chân trang + chính sách bảo mật mục 8 (`#cookie`).
- Nguồn khách giữ trong phiên (`src/lib/attribution.js`, sessionStorage `vipg_attr_v1`): utm_source/medium/campaign/term/content, gclid → google/cpc, fbclid → facebook, trang vào đầu. Form gửi 5 khóa UTM về CRM (hợp đồng CRM). gclid/fbclid/trang vào đầu CHƯA vào CRM (cần mở rộng hợp đồng intake — giai đoạn CRM).
- CSP mở: script-src `https://www.googletagmanager.com`; connect-src/img-src `*.google-analytics.com`, `*.analytics.google.com`, `*.googletagmanager.com`. Thêm Meta Pixel sau này phải mở thêm `connect.facebook.net` / `www.facebook.com` (và sửa tests/analytics.test.mjs).
- Tắt: build `VIPG_GTM_ID=` (rỗng); bản DEMO và bản dưới thư mục con tự tắt.
- Việc owner trong GTM: tạo thẻ "Google tag" với `G-ENV5VPLGFE`, kích hoạt All Pages; tạo thẻ GA4 Event cho `lead_submit`, `zalo_click`, `call_click`, `quote_cta_click` (biến sự kiện tùy chỉnh); Xuất bản. Trong GA4 đánh dấu `lead_submit` là sự kiện chính.
