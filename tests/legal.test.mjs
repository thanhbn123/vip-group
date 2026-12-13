// VIPG-WEB-042 · Trang pháp lý TMĐT + chuyển tiếp /shop sang VIP SHOP. Chạy sau `npm run build` (pretest).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker, { handleShop, isShopPath, SHOP_ORIGIN_DEFAULT } from '../public/_worker.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const POLICY_PATHS = ['/dieu-khoan/', '/chinh-sach-van-chuyen/', '/chinh-sach-doi-tra/', '/chinh-sach-thanh-toan/', '/giai-quyet-khieu-nai/', '/chinh-sach-bao-mat/'];
const read = (p) => readFileSync(join(dist, p, 'index.html'), 'utf8');

function allHtml(dir = dist) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return allHtml(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

for (const p of POLICY_PATHS) {
  test(`trang chính sách ${p}: có, đúng 1 h1, có thông tin người bán, không còn chữ giữ chỗ`, () => {
    assert.ok(existsSync(join(dist, p, 'index.html')), `thiếu ${p}`);
    const html = read(p);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
    assert.match(html, /CÔNG TY TNHH VIP GROUP/);
    assert.match(html, /4900951703/);
    assert.doesNotMatch(html, /⟦|CẦN ANH|ĐỀ XUẤT|TODO/);
    assert.doesNotMatch(html, /noindex/, 'trang chính sách phải được lập chỉ mục');
  });
}

test('footer MỌI trang: thông tin doanh nghiệp + đủ 6 link chính sách', () => {
  const pages = allHtml().filter((f) => !f.endsWith('404.html'));
  assert.ok(pages.length > 10);
  for (const f of pages) {
    const html = readFileSync(f, 'utf8');
    const footer = html.slice(html.lastIndexOf('<footer'));
    assert.match(footer, /Mã số doanh nghiệp: 4900951703/, f);
    assert.match(footer, /đăng ký lần đầu ngày 21\/10\/2026/, f);
    assert.match(footer, /Người đại diện theo pháp luật:/, f);
    assert.match(footer, /Số 183 đường Bắc Sơn/, f);
    for (const p of POLICY_PATHS) assert.ok(footer.includes(`href="${p}"`), `${f} thiếu link ${p}`);
  }
});

test('chưa gắn logo Bộ Công Thương khi chưa có xác nhận', () => {
  for (const f of allHtml()) assert.doesNotMatch(readFileSync(f, 'utf8'), /online\.gov\.vn|dathongbao|Đã thông báo Bộ Công Thương/i, f);
});

test('mức chính sách owner duyệt 10/12/2026 hiện đúng', () => {
  assert.match(read('/chinh-sach-thanh-toan/'), /50% tổng báo giá, tối thiểu 100\.000đ/);
  assert.match(read('/chinh-sach-thanh-toan/'), /48 giờ/);
  assert.match(read('/chinh-sach-doi-tra/'), /5 ngày làm việc/);
  assert.match(read('/chinh-sach-van-chuyen/'), /gấp 10 lần tiền cước/);
  assert.match(read('/giai-quyet-khieu-nai/'), /24 giờ/);
});

test('báo cáo: thông tin pháp lý owner chưa cung cấp (không làm hỏng test)', async (t) => {
  const src = readFileSync(join(root, 'src/data/vi/legal.ts'), 'utf8');
  const missing = [...src.matchAll(/^\s*(\w+): null as/gm)].map((m) => m[1]);
  t.diagnostic(missing.length ? `CÒN THIẾU trước khi nộp hồ sơ TMĐT: ${missing.join(', ')}` : 'Đủ thông tin pháp lý');
});

// ---- /shop → VIP SHOP ----
const req = (path, init = {}) => new Request(`https://www.vipgroup.com.vn${path}`, init);

test('isShopPath', () => {
  for (const p of ['/shop', '/shop/', '/shop/static/a.js', '/shop/api/public/x']) assert.ok(isShopPath(p), p);
  for (const p of ['/shopping/', '/', '/api/shop', '/logistics/']) assert.ok(!isShopPath(p), p);
});

test('SHOP_ORIGIN=off → giao cho trang tĩnh (404), không gọi ra ngoài', async () => {
  let assets = 0, outbound = 0;
  const env = { SHOP_ORIGIN: 'off', ASSETS: { fetch: async () => { assets++; return new Response('nf', { status: 404 }); } } };
  const r = await handleShop(req('/shop/'), env, async () => { outbound++; return new Response(''); });
  assert.equal(r.status, 404); assert.equal(assets, 1); assert.equal(outbound, 0);
});

test('/shop → 301 sang /shop/', async () => {
  const r = await handleShop(req('/shop?x=1'), { SHOP_ORIGIN: 'https://shop-origin.example' }, async () => assert.fail('không được gọi'));
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('Location'), 'https://www.vipgroup.com.vn/shop/?x=1');
});

test('/shop/* chuyển nguyên đường dẫn + query, kèm secret, bỏ Host/secret khách gửi', async () => {
  let seen;
  const env = { SHOP_ORIGIN: 'https://shop-origin.example', SHOP_PROXY_SECRET: 's3cret' };
  const r = await handleShop(req('/shop/api/public/products?page=2', { headers: { 'X-Shop-Proxy-Secret': 'gia-mao', 'CF-Connecting-IP': '1.2.3.4', Cookie: 'a=b' } }), env,
    async (url, init) => { seen = { url, init }; return new Response('ok', { status: 200, headers: { 'Set-Cookie': 'sid=1; Path=/shop' } }); });
  assert.equal(seen.url, 'https://shop-origin.example/shop/api/public/products?page=2');
  assert.equal(seen.init.headers.get('X-Shop-Proxy-Secret'), 's3cret');
  assert.equal(seen.init.headers.get('X-Forwarded-Host'), 'www.vipgroup.com.vn');
  assert.equal(seen.init.headers.get('X-Forwarded-For'), '1.2.3.4');
  assert.equal(seen.init.headers.get('Cookie'), 'a=b');
  assert.equal(seen.init.redirect, 'manual');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Set-Cookie'), 'sid=1; Path=/shop');
});

test('POST /shop/* chuyển body', async () => {
  let body;
  await handleShop(req('/shop/api/public/orders', { method: 'POST', body: '{"a":1}', headers: { 'content-type': 'application/json' } }), { SHOP_ORIGIN: 'https://shop-origin.example' },
    async (url, init) => { body = await new Response(init.body).text(); return new Response('{}', { status: 201 }); });
  assert.equal(body, '{"a":1}');
});

test('Location trỏ về origin nội bộ được đổi lại thành www', async () => {
  const r = await handleShop(req('/shop/gio-hang'), { SHOP_ORIGIN: 'https://shop-origin.example' },
    async () => new Response(null, { status: 302, headers: { Location: 'https://shop-origin.example/shop/tra-cuu?t=1' } }));
  assert.equal(r.headers.get('Location'), 'https://www.vipgroup.com.vn/shop/tra-cuu?t=1');
});

test('SHOP_ORIGIN http (không phải localhost) bị từ chối', async () => {
  const r = await handleShop(req('/shop/'), { SHOP_ORIGIN: 'http://160.22.170.20:18196' }, async () => assert.fail('không được gọi'));
  assert.equal(r.status, 502);
});

test('origin lỗi mạng → 502 có hướng dẫn, không lộ chi tiết', async () => {
  const r = await handleShop(req('/shop/'), { SHOP_ORIGIN: 'https://shop-origin.example' }, async () => { throw new Error('ECONNREFUSED 10.0.0.1'); });
  assert.equal(r.status, 502);
  const t = await r.text();
  assert.match(t, /0961 102 655/); assert.doesNotMatch(t, /ECONNREFUSED|10\.0\.0\.1/);
});

test('không đặt SHOP_ORIGIN → dùng gốc mặc định shop-origin.vipgroup.com.vn', async () => {
  let seen;
  await handleShop(req('/shop/sp/1'), {}, async (url) => { seen = url; return new Response('ok'); });
  assert.equal(SHOP_ORIGIN_DEFAULT, 'https://shop-origin.vipgroup.com.vn');
  assert.equal(seen, 'https://shop-origin.vipgroup.com.vn/shop/sp/1');
});

test('worker.fetch định tuyến /shop/ trước các nhánh khác', async () => {
  let assets = 0;
  const env = { SHOP_ORIGIN: 'off', ASSETS: { fetch: async () => { assets++; return new Response('', { status: 404 }); } } };
  const r = await worker.fetch(req('/shop/'), env, {});
  assert.equal(r.status, 404); assert.equal(assets, 1);
});

test('_routes.json đưa /shop qua worker', () => {
  const routes = JSON.parse(readFileSync(join(root, 'public/_routes.json'), 'utf8'));
  assert.ok(routes.include.includes('/shop') && routes.include.includes('/shop/*'));
});

test('VIPG-WEB-045: /cong-ty-thanh-vien(/) chuyển 301 về trang chủ', async () => {
  for (const p of ['/cong-ty-thanh-vien', '/cong-ty-thanh-vien/']) {
    const r = await worker.fetch(new Request(`https://www.vipgroup.com.vn${p}`), {}, {});
    assert.equal(r.status, 301);
    assert.equal(r.headers.get('location'), 'https://www.vipgroup.com.vn/');
  }
  const routes = JSON.parse(readFileSync(join(root, 'public/_routes.json'), 'utf8'));
  assert.ok(routes.include.includes('/cong-ty-thanh-vien') && routes.include.includes('/cong-ty-thanh-vien/'));
});
