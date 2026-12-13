/**
 * VIPG-WEB-044 · Bảng giá NHẬP KHẨU CHÍNH NGẠCH Trung – Việt (owner gửi ảnh 14/12/2026, duyệt đăng web + cổng khách).
 * Đây là bảng giá chính ngạch RIÊNG, không phải công thức hoá đơn của hệ thống (owner 14/12/2026: "chưa sửa vào hệ thống").
 * Lô dưới 100 kg: owner 14/12/2026 "tính cước như bảng giá hiện tại" → trỏ về bảng giá vận chuyển (src/data/vi/pricing.ts).
 * Mốc cân viết lại cho không chồng nhau (ảnh gốc: "100–1.000", "1.000–3.000", "3.000 – dưới 5.000", "trên 5.000").
 * Đổi nội dung ở đây = đổi giá công bố với khách: chỉ sửa khi owner chốt lại. Cổng khách CRM giữ bản sao cùng số.
 */
export const SRC_OWNER_CHINH_NGACH = 'Owner gửi ảnh bảng giá chính ngạch 14/12/2026';

export interface ImportCostRow {
  label: string;
  /** Mỗi dòng: chữ trước + phần in đậm + chữ sau. */
  lines: { before?: string; strong?: string; after?: string }[];
}

export const chinhNgach = {
  title: 'Chi phí khi đi hàng chính ngạch Trung – Việt',
  updated: '2026-12-14',
  rows: [
    { label: 'Thuế VAT', lines: [{ before: 'Thường từ', strong: '8–10%', after: ', tùy theo loại mặt hàng.' }] },
    {
      label: 'Thuế nhập khẩu',
      lines: [{ before: 'Tùy từng loại sản phẩm. Trường hợp khai báo C/O Form E (giấy chứng nhận xuất xứ hàng Trung Quốc), thuế nhập khẩu thường được giảm xuống', strong: '0%', after: '.' }],
    },
    {
      label: 'Phí dịch vụ',
      lines: [
        { strong: '2%', after: 'trên tổng giá trị hoá đơn' },
        { strong: '1,5%', after: 'với hoá đơn trên 100 triệu' },
        { strong: '1%', after: 'với hoá đơn trên 500 triệu' },
      ],
    },
    {
      label: 'Phí tờ khai',
      lines: [
        { strong: '200.000đ', after: 'mỗi dòng hàng trên tờ khai' },
        { strong: '150.000đ', after: 'mỗi dòng hàng khi tờ khai trên 50 dòng hàng' },
      ],
    },
  ] as ImportCostRow[],
  freightTitle: 'Cước vận chuyển (tính theo trọng lượng)',
  freight: [
    { label: 'Dưới 100 kg', price: null, note: 'Tính theo bảng giá vận chuyển hiện hành' },
    { label: 'Từ 100 đến dưới 1.000 kg', price: 6000 },
    { label: 'Từ 1.000 đến dưới 3.000 kg', price: 5000 },
    { label: 'Từ 3.000 đến dưới 5.000 kg', price: 4000 },
    { label: 'Từ 5.000 kg trở lên', price: 3000 },
  ] as { label: string; price: number | null; note?: string }[],
  note: 'Mức thuế thực tế phụ thuộc mã HS và hồ sơ từng lô hàng — bảng trên để quý khách ước tính; con số chốt theo tờ khai thực tế của lô. Liên hệ VIP GROUP để được báo giá chính xác cho lô hàng của mình.',
  source: SRC_OWNER_CHINH_NGACH,
};
