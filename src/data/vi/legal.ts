/**
 * VIPG-WEB-042 · Thông tin pháp lý phục vụ thông báo nền tảng TMĐT bán hàng (Luật TMĐT 122/2025/QH15).
 * Owner duyệt mức chính sách 10/12/2026 (bản nháp: vip-shop/docs/phap-ly/).
 * Trường `null` = owner chưa cung cấp → trang/footer KHÔNG hiện dòng đó (không in chữ giữ chỗ).
 * `npm test` (tests/legal.test.mjs) liệt kê trường còn thiếu; KHÔNG nộp hồ sơ khi còn thiếu.
 */
export const POLICY_UPDATED = '10/12/2026';

export const legal = {
  /** Ngày cấp lần đầu Giấy CN ĐKDN (= ngày thành lập trong company.ts). */
  registrationDate: '21/10/2026',
  /** Nơi cấp Giấy CN ĐKDN — owner chưa cung cấp. */
  registrationIssuer: null as string | null,
  /** Người chịu trách nhiệm quản lý website — owner chưa cung cấp. */
  webManager: null as { name: string; title: string } | null,
  /** Người phụ trách giải quyết khiếu nại — owner chưa cung cấp. */
  complaintOfficer: null as { name: string; title: string } | null,
  /** Giờ hỗ trợ (owner duyệt 10/12/2026). */
  supportHours: '8h–21h hằng ngày',
};

/** Thứ tự = thứ tự hiện ở footer. Mọi trang trong đây phải có trong sitemap (tests/legal.test.mjs). */
export const POLICIES = [
  { href: '/dieu-khoan/', label: 'Điều khoản giao dịch chung' },
  { href: '/chinh-sach-van-chuyen/', label: 'Vận chuyển & giao nhận' },
  { href: '/chinh-sach-doi-tra/', label: 'Đổi trả, hoàn tiền & hủy đơn' },
  { href: '/chinh-sach-thanh-toan/', label: 'Thanh toán & đặt cọc' },
  { href: '/giai-quyet-khieu-nai/', label: 'Giải quyết khiếu nại' },
  { href: '/chinh-sach-bao-mat/', label: 'Chính sách bảo mật' },
] as const;

/** Mức owner duyệt 10/12/2026 — đồng bộ với cấu hình VIP SHOP (deposit_rule, quote_valid_hours). */
export const TERMS = {
  depositPercent: 50,
  depositMinVnd: 100_000,
  quoteValidHours: 48,
  claimWindowHours: 48,
  refundWorkingDays: 5,
  compensationPayWorkingDays: 7,
  storageFreeDays: 15,
  complaintAckHours: 24,
  complaintReplyWorkingDays: 3,
  complaintReplyMaxWorkingDays: 7,
  recordRetentionYears: 10,
};
