// @ts-check
/**
 * VIPG-WEB-044 — Giữ nguồn khách (UTM / mã click quảng cáo / trang vào đầu tiên) trong PHIÊN duyệt web.
 * Khách vào landing có ?utm_… rồi bấm sang trang khác điền form → form vẫn gửi đúng nguồn về CRM.
 * Chỉ lưu sessionStorage (mất khi đóng tab), KHÔNG chứa dữ liệu cá nhân. File .js thuần để test bằng node --test.
 */
export const ATTR_STORE = 'vipg_attr_v1';
const UTM = /** @type {const} */ (['source', 'medium', 'campaign', 'term', 'content']);
/** @param {unknown} v @param {number} n */
const cut = (v, n) => String(v ?? '').trim().slice(0, n);

/**
 * Tính nguồn mới từ URL hiện tại + nguồn đã lưu (hàm thuần).
 * - URL có utm_* / gclid / fbclid → nguồn MỚI (chạm gần nhất trong phiên), giữ trang vào đầu tiên của phiên.
 * - Không có → giữ nguồn cũ; chưa có gì mà đến từ web khác → nguồn = tên miền giới thiệu.
 * @param {{ search: string, pathname: string, host: string, referrer: string }} loc
 * @param {Record<string, string> | null} prev
 */
export function nextAttribution(loc, prev) {
  const p = new URLSearchParams(loc.search);
  /** @type {Record<string, string>} */
  const tagged = {};
  for (const k of UTM) { const v = cut(p.get(`utm_${k}`), 120); if (v) tagged[k] = v; }
  const gclid = cut(p.get('gclid'), 200);
  const fbclid = cut(p.get('fbclid'), 200);
  let refHost = '';
  try { refHost = loc.referrer ? new URL(loc.referrer).host : ''; } catch { refHost = ''; }
  const external = refHost && refHost !== loc.host ? refHost : '';
  const landing = prev?.landing || cut(loc.pathname, 200) || '/';
  if (Object.keys(tagged).length || gclid || fbclid) {
    return { ...tagged, ...(gclid ? { gclid } : {}), ...(fbclid ? { fbclid } : {}), ...(external ? { referrer: external } : {}), landing };
  }
  if (prev) return prev;
  return external ? { referrer: external, landing } : { landing };
}

/**
 * UTM gửi CRM (hợp đồng CRM chỉ nhận source/medium/campaign/term/content). Thiếu utm_source thì suy ra:
 * gclid → google/cpc; fbclid → facebook; có web giới thiệu → tên miền đó (như hành vi cũ của form).
 * @param {Record<string, string> | null} a
 */
export function leadUtm(a) {
  const u = { source: '', medium: '', campaign: '', term: '', content: '' };
  if (!a) return u;
  for (const k of UTM) u[k] = a[k] || '';
  if (!u.source) {
    if (a.gclid) { u.source = 'google'; u.medium = u.medium || 'cpc'; }
    else if (a.fbclid) u.source = 'facebook';
    else if (a.referrer) u.source = a.referrer;
  }
  return u;
}

/** Đọc + cập nhật nguồn của phiên (trình duyệt). Lỗi bộ nhớ (chế độ riêng tư…) → vẫn trả kết quả, không lưu. */
export function captureAttribution() {
  let prev = null;
  try { prev = JSON.parse(sessionStorage.getItem(ATTR_STORE) || 'null'); } catch { prev = null; }
  const next = nextAttribution({ search: location.search, pathname: location.pathname, host: location.host, referrer: document.referrer }, prev);
  try { sessionStorage.setItem(ATTR_STORE, JSON.stringify(next)); } catch { /* bỏ qua */ }
  return next;
}
