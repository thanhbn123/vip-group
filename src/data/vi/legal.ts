/**
 * VIPG-WEB-042 · Thông tin pháp lý phục vụ thông báo nền tảng TMĐT bán hàng (Luật TMĐT 122/2025/QH15).
 * Owner duyệt mức chính sách 10/12/2026 (bản nháp: vip-shop/docs/phap-ly/).
 * Trường `null` = owner chưa cung cấp → trang/footer KHÔNG hiện dòng đó (không in chữ giữ chỗ).
 * `npm test` (tests/legal.test.mjs) liệt kê trường còn thiếu; KHÔNG nộp hồ sơ khi còn thiếu.
 */
export const POLICY_UPDATED = '11/12/2026';

export const legal = {
  /** Ngày cấp lần đầu Giấy CN ĐKDN (= ngày thành lập trong company.ts). */
  registrationDate: '21/10/2026',
  /** Nơi cấp Giấy CN ĐKDN (theo giấy ĐKDN, owner gửi 11/12/2026). */
  registrationIssuer: 'Phòng Đăng ký kinh doanh – Sở Tài chính tỉnh Lạng Sơn' as string | null,
  /** Người chịu trách nhiệm quản lý website (owner xác nhận 11/12/2026). */
  webManager: { name: 'Dương Văn Thành', title: 'Giám đốc' } as { name: string; title: string } | null,
  /** Người phụ trách giải quyết khiếu nại (owner xác nhận 11/12/2026). */
  complaintOfficer: { name: 'Dương Văn Thành', title: 'Giám đốc' } as { name: string; title: string } | null,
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

/** Mức owner duyệt 10/12/2026 (dịch vụ đặt hàng hộ). VIP SHOP có mức riêng ở SHOP_TERMS. */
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

/** VIP SHOP — owner chốt 11/12/2026, đồng bộ với cấu hình production VIP SHOP (deposit_rule, quote_valid_hours, return_policy). */
export const SHOP_TERMS = {
  depositPercent: 100,
  quoteValidHours: 24,
};
