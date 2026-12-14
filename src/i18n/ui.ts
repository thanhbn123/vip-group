import type { Locale } from './config';

export interface NavItem {
  key: string;
  label: string;
  href: string;
}

const ui = {
  vi: {
    skipToContent: 'Bỏ qua tới nội dung chính',
    openMenu: 'Mở menu',
    closeMenu: 'Đóng menu',
    mainNav: 'Điều hướng chính',
    updating: 'Đang cập nhật',
    accountNav: 'Tài khoản khách hàng',
    accountLabel: 'Khách hàng VIP GROUP',
    login: 'Đăng nhập',
    register: 'Đăng ký tài khoản',
    nav: [
      { key: 'home', label: 'Trang chủ', href: '/' },
      { key: 'about', label: 'Giới thiệu', href: '/gioi-thieu/' },
      { key: 'sectors', label: 'Lĩnh vực hoạt động', href: '/linh-vuc-hoat-dong/' },
      { key: 'logistics', label: 'Logistics', href: '/logistics/' },
      // VIPG-WEB-046 (owner 14/12/2026: "Trang riêng + menu").
      { key: 'video', label: 'Việt hóa video', href: '/viet-hoa-video/' },
      { key: 'news', label: 'Tin tức', href: '/tin-tuc/' },
      { key: 'careers', label: 'Tuyển dụng', href: '/tuyen-dung/' },
      { key: 'contact', label: 'Liên hệ', href: '/lien-he/' },
    ] satisfies NavItem[],
  },
};

export function t(locale: Locale) {
  return ui[locale];
}
