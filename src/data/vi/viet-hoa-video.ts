/**
 * VIPG-WEB-046 · Trang "Việt hóa video" (owner 14/12/2026: "Trang riêng + menu").
 * Cổng dịch vụ + tải tiện ích nằm ở video.vipgroup.com.vn (VIP VIDEO AI) — web này chỉ giới thiệu và dẫn link.
 * Chỉ ghi đúng các ý owner đã chốt: miễn phí; không giới hạn số video mỗi người (dùng chung nên có lúc xếp hàng);
 * cần mã ghép đôi do VIP GROUP cấp; 3 bước; tự xóa sau 7 ngày; chỉ gửi video có quyền sử dụng; bản dịch tự động có thể sai.
 * KHÔNG thêm tính năng, giá, số liệu khác khi owner chưa chốt.
 */
export const VIDEO_PORTAL_URL = 'https://video.vipgroup.com.vn/';

export const vietHoaVideo = {
  path: '/viet-hoa-video/',
  extensionName: 'VIP GROUP — Việt hóa video',
  title: 'Việt hóa video sản phẩm Trung Quốc',
  description: 'Thêm phụ đề và giọng đọc tiếng Việt cho video sản phẩm 1688, Taobao, Tmall, Xiaohongshu, Pinduoduo ngay trong Chrome. Miễn phí, cần mã do VIP GROUP cấp.',
  heading: 'Việt hóa video sản phẩm ngay trong Chrome',
  platforms: ['1688', 'Taobao', 'Tmall', 'Xiaohongshu', 'Pinduoduo'],
  ctaPrimary: 'Tải tiện ích & hướng dẫn',
  ctaSecondary: 'Xin mã dùng thử',
  highlights: [
    { title: 'Miễn phí', text: 'Không mất phí sử dụng.' },
    { title: 'Không giới hạn số video', text: 'Mỗi người dùng không bị giới hạn số video. Nhiều người dùng chung nên có lúc phải xếp hàng chờ xử lý.' },
    { title: 'Cần mã ghép đôi', text: 'Tiện ích cần mã ghép đôi do VIP GROUP cấp. Liên hệ nhân viên VIP GROUP hoặc nhắn Zalo để nhận mã.' },
    { title: 'Chrome trên Windows hoặc Mac', text: 'Dùng ngay trong trình duyệt Chrome trên máy tính Windows hoặc Mac.' },
  ],
  steps: [
    { title: 'Tải gói cài', text: 'Tải gói cài tiện ích và hướng dẫn tại video.vipgroup.com.vn.' },
    { title: 'Cài vào Chrome', text: 'Cài tiện ích “VIP GROUP — Việt hóa video” vào Chrome theo hướng dẫn đi kèm.' },
    { title: 'Nhập mã', text: 'Nhập mã ghép đôi do VIP GROUP cấp để bắt đầu Việt hóa video.' },
  ],
  notes: [
    'Video và kết quả tự xóa sau 7 ngày.',
    'Chỉ gửi video bạn có quyền sử dụng.',
    'Bản dịch tự động có thể sai — hãy kiểm tra lại trước khi dùng.',
  ],
};
