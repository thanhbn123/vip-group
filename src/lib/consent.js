// @ts-check
/**
 * VIPG-WEB-044 — Đồng ý cookie đo lường/quảng cáo (Google Consent Mode v2).
 * Mặc định TỪ CHỐI mọi loại; chỉ chuyển "granted" khi khách bấm Đồng ý. Lựa chọn lưu 12 tháng.
 * File .js thuần để test bằng node --test.
 */
export const CONSENT_STORE = 'vipg_consent_v1';
export const CONSENT_MAX_AGE_MS = 365 * 24 * 3600 * 1000;
const TYPES = ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage'];

/** @param {'granted' | 'denied'} v */
export const consentState = (v) => Object.fromEntries(TYPES.map((t) => [t, v]));

/**
 * Lựa chọn còn hiệu lực hay không (hàm thuần).
 * @param {string | null} raw @param {number} now
 * @returns {'granted' | 'denied' | null}
 */
export function parseConsent(raw, now) {
  try {
    const c = JSON.parse(raw || 'null');
    if (!c || (c.choice !== 'granted' && c.choice !== 'denied')) return null;
    const at = Date.parse(c.at);
    if (!Number.isFinite(at) || now - at > CONSENT_MAX_AGE_MS || at - now > 86400000) return null;
    return c.choice;
  } catch { return null; }
}

/** @param {'granted' | 'denied'} choice @param {number} now */
export const serializeConsent = (choice, now) => JSON.stringify({ v: 1, choice, at: new Date(now).toISOString() });

export function readConsent() {
  try { return parseConsent(localStorage.getItem(CONSENT_STORE), Date.now()); } catch { return null; }
}
/** @param {'granted' | 'denied'} choice */
export function saveConsent(choice) {
  try { localStorage.setItem(CONSENT_STORE, serializeConsent(choice, Date.now())); } catch { /* chế độ riêng tư: chỉ áp dụng cho trang này */ }
}
