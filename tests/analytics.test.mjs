// VIPG-WEB-044 — GTM + đồng ý cookie (Consent Mode v2) + giữ nguồn khách trong phiên.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const A = await import(pathToFileURL(join(root, 'src/lib/attribution.js')).href);
const C = await import(pathToFileURL(join(root, 'src/lib/consent.js')).href);
const W = await import(pathToFileURL(join(root, 'public/_worker.js')).href);

const allHtml = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? allHtml(p) : f.endsWith('.html') ? [p] : [];
});
const cspOf = (html) => html.match(/<meta http-equiv="content-security-policy" content="([^"]+)"/)?.[1] ?? '';
const loc = (o = {}) => ({ search: '', pathname: '/', host: 'www.vipgroup.com.vn', referrer: '', ...o });

// ---------- Nguồn khách ----------
test('nguồn: vào landing có UTM → sang trang khác (không UTM) vẫn giữ UTM + trang vào đầu', () => {
  const a1 = A.nextAttribution(loc({ search: '?utm_source=facebook&utm_medium=paid&utm_campaign=b-chinh-ngach&utm_content=video1', pathname: '/logistics/nhap-khau/' }), null);
  assert.deepEqual(a1, { source: 'facebook', medium: 'paid', campaign: 'b-chinh-ngach', content: 'video1', landing: '/logistics/nhap-khau/' });
  const a2 = A.nextAttribution(loc({ pathname: '/lien-he/', referrer: 'https://www.vipgroup.com.vn/logistics/nhap-khau/' }), a1);
  assert.deepEqual(a2, a1);
  assert.deepEqual(A.leadUtm(a2), { source: 'facebook', medium: 'paid', campaign: 'b-chinh-ngach', term: '', content: 'video1' });
});

test('nguồn: chạm mới có UTM thay nguồn cũ nhưng giữ trang vào đầu tiên của phiên', () => {
  const a1 = A.nextAttribution(loc({ search: '?utm_source=zalo', pathname: '/a/' }), null);
  const a2 = A.nextAttribution(loc({ search: '?utm_source=google&utm_medium=cpc', pathname: '/b/' }), a1);
  assert.equal(a2.source, 'google'); assert.equal(a2.medium, 'cpc'); assert.equal(a2.landing, '/a/');
});

test('nguồn: gclid → google/cpc; fbclid → facebook; web giới thiệu → tên miền; vào thẳng → rỗng', () => {
  assert.deepEqual(A.leadUtm(A.nextAttribution(loc({ search: '?gclid=abc' }), null)), { source: 'google', medium: 'cpc', campaign: '', term: '', content: '' });
  assert.equal(A.leadUtm(A.nextAttribution(loc({ search: '?fbclid=xyz', referrer: 'https://l.facebook.com/' }), null)).source, 'facebook');
  assert.equal(A.leadUtm(A.nextAttribution(loc({ referrer: 'https://www.google.com/' }), null)).source, 'www.google.com');
  assert.equal(A.leadUtm(A.nextAttribution(loc({ referrer: 'https://www.vipgroup.com.vn/x/' }), null)).source, '');
  assert.equal(A.leadUtm(null).source, '');
});

test('nguồn: cắt độ dài, referrer hỏng không làm lỗi', () => {
  const a = A.nextAttribution(loc({ search: `?utm_campaign=${'x'.repeat(500)}`, referrer: 'không-phải-url' }), null);
  assert.equal(a.campaign.length, 120);
  assert.equal(a.referrer, undefined);
});

// ---------- Đồng ý cookie ----------
test('đồng ý: chỉ nhận granted/denied còn hạn 12 tháng; hỏng/hết hạn → hỏi lại', () => {
  const now = Date.UTC(2026, 11, 14);
  assert.equal(C.parseConsent(C.serializeConsent('granted', now), now), 'granted');
  assert.equal(C.parseConsent(C.serializeConsent('denied', now), now + 300 * 86400000), 'denied');
  assert.equal(C.parseConsent(C.serializeConsent('granted', now), now + 366 * 86400000), null, 'hết hạn');
  assert.equal(C.parseConsent(C.serializeConsent('granted', now + 5 * 86400000), now), null, 'ngày tương lai');
  for (const bad of [null, '', '{', '{"choice":"yes","at":"2026-12-14"}', '{"choice":"granted"}']) assert.equal(C.parseConsent(bad, now), null, String(bad));
  assert.deepEqual(C.consentState('denied'), { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
});

// ---------- Bản build ----------
test('build: mọi trang có đúng 1 GTM-M5JBZXB8, banner ẩn sẵn, CSP mở đúng miền Google, không Facebook', () => {
  const files = allHtml(dist).filter((f) => !f.includes('/dist/shop'));
  assert.ok(files.length > 20);
  for (const f of files) {
    const html = readFileSync(f, 'utf8');
    if (!/<html/.test(html) || !cspOf(html)) continue;
    assert.equal((html.match(/data-gtm="GTM-M5JBZXB8"/g) ?? []).length, 1, `${f}: GTM`);
    assert.match(html, /<div class="consent"[^>]*data-consent[^>]*hidden/, `${f}: banner phải ẩn tới khi script quyết định`);
    const csp = cspOf(html);
    assert.match(csp, /script-src [^;]*https:\/\/www\.googletagmanager\.com/, f);
    assert.match(csp, /connect-src 'self'[^;]*https:\/\/\*\.google-analytics\.com/, f);
    assert.doesNotMatch(csp, /facebook|unsafe-inline|unsafe-eval/, f);
  }
});

test('build: script GTM đặt consent default=denied TRƯỚC khi tải gtm.js', () => {
  const html = readFileSync(join(dist, 'lien-he/index.html'), 'utf8');
  const js = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('gtm.js'));
  assert.ok(js, 'không thấy script GTM');
  const iDefault = js.indexOf('`default`');
  const iLoad = js.indexOf('googletagmanager.com/gtm.js');
  assert.ok(iDefault > 0 && iLoad > iDefault, 'consent default phải đứng trước gtm.js');
  assert.match(js, /analytics_storage/);
  assert.match(js, /arguments/, 'gtag phải đẩy đối tượng arguments');
});

test('chính sách bảo mật: có mục cookie, nêu Google Analytics/Tag Manager, bỏ câu "không gắn công cụ theo dõi"', () => {
  const html = readFileSync(join(dist, 'chinh-sach-bao-mat/index.html'), 'utf8');
  assert.match(html, /id="cookie"/);
  assert.match(html, /Google Analytics/);
  assert.match(html, /data-consent-open/);
  assert.doesNotMatch(html, /không gắn công cụ quảng cáo hay theo dõi/);
});

test('build tắt GTM (VIPG_GTM_ID=): không banner, không miền Google trong CSP', { timeout: 180000 }, () => {
  const out = join(root, 'dist-test-nogtm');
  const r = spawnSync('npx', ['astro', 'build'], { cwd: root, env: { ...process.env, VIPG_GTM_ID: '', VIPG_OUTDIR: out }, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const html = readFileSync(join(out, 'lien-he/index.html'), 'utf8');
  assert.doesNotMatch(html, /data-gtm|googletagmanager|google-analytics|Cài đặt cookie/);
  const js = readdirSync(join(out, '_astro')).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(out, '_astro', f), 'utf8')).join('');
  assert.doesNotMatch(js, /googletagmanager/, 'script GTM không lọt vào bản build');
  spawnSync('rm', ['-rf', out]);
});

// ---------- Worker → CRM ----------
test('worker: chuyển utm term/content về CRM (hợp đồng CRM nhận 5 khóa)', () => {
  const r = W.validate({
    name: 'Nguyễn Văn Thử', phone: '0961102655', email: '', need: 'nhap-khau-chinh-ngach', route: 'chua-ro', weight_kg: '', message: '',
    consent: true, website: '', started_at: 0, idempotency_key: 'abcdef1234567890abcd', page: '/lien-he/',
    utm: { source: 'facebook', medium: 'paid', campaign: 'b', term: 'chinh ngach', content: 'video1', gclid: 'bo-qua' },
  }, 60_000);
  assert.ok(r?.lead, `validate: ${JSON.stringify(r?.errors)}`);
  const p = W.crmPayload(r.lead);
  assert.deepEqual(p.utm, { source: 'facebook', medium: 'paid', campaign: 'b', term: 'chinh ngach', content: 'video1' });
});
