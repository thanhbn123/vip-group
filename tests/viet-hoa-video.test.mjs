// VIPG-WEB-046 · Trang "Việt hóa video" (owner 14/12/2026: "Trang riêng + menu").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = 'https://www.vipgroup.com.vn';
const PATH = '/viet-hoa-video/';
const PORTAL = 'https://video.vipgroup.com.vn/';
const ZALO = 'https://zalo.me/0961102655';
const file = join(dist, PATH, 'index.html');
const read = (p) => readFileSync(join(dist, p), 'utf8');
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const anchors = (h) => [...h.matchAll(/<a\s[^>]*>/g)].map((m) => m[0]);

test('build có /viet-hoa-video/index.html (trang tĩnh → 200)', () => {
  assert.ok(existsSync(file), `thiếu ${file}`);
});

test('SEO: title, description, canonical, og:url; cho phép lập chỉ mục', () => {
  const html = readFileSync(file, 'utf8');
  assert.match(html, /<title>Việt hóa video sản phẩm Trung Quốc \| VIP GROUP<\/title>/);
  const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';
  assert.ok(desc.length >= 50 && desc.length <= 170, `description dài ${desc.length}`);
  assert.match(desc, /phụ đề và giọng đọc tiếng Việt/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}${PATH}"`));
  assert.match(html, new RegExp(`<meta property="og:url" content="${SITE}${PATH}"`));
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/);
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
});

test('CTA chính "Tải tiện ích & hướng dẫn" → video.vipgroup.com.vn (rel="noopener", có data-track)', () => {
  const html = readFileSync(file, 'utf8');
  const primary = anchors(html).filter((a) => a.includes(`href="${PORTAL}"`));
  assert.ok(primary.length >= 1, 'thiếu link sang cổng video');
  for (const a of primary) {
    assert.match(a, /rel="[^"]*noopener/, a);
    assert.match(a, /data-track="video_extension_click"/, a);
    assert.match(a, /data-track-location="video_[a-z_]+"/, a);
  }
  assert.match(html, /<a [^>]*class="btn btn-primary"[^>]*href="https:\/\/video\.vipgroup\.com\.vn\/"[^>]*>Tải tiện ích &amp; hướng dẫn/);
});

test('CTA phụ "Xin mã dùng thử" → Zalo VIP GROUP (zalo_click) + link trang liên hệ', () => {
  const html = readFileSync(file, 'utf8');
  assert.match(html, /<a [^>]*href="https:\/\/zalo\.me\/0961102655"[^>]*data-track="zalo_click"[^>]*data-track-location="video_hero"[^>]*>Xin mã dùng thử/);
  assert.match(html, /<a [^>]*href="https:\/\/zalo\.me\/0961102655"[^>]*data-track="zalo_click"[^>]*data-track-location="video_cta"/);
  assert.ok(anchors(html).some((a) => a.includes('href="/lien-he/"')), 'thiếu link /lien-he/');
  assert.ok(html.includes(ZALO));
});

test('nội dung đúng các ý owner chốt (không thêm giá/số liệu khác)', () => {
  const t = text(readFileSync(file, 'utf8'));
  for (const s of ['VIP GROUP — Việt hóa video', '1688', 'Taobao', 'Tmall', 'Xiaohongshu', 'Pinduoduo', 'Chrome', 'Windows hoặc Mac',
    'Miễn phí', 'Không giới hạn số video', 'xếp hàng', 'mã ghép đôi', '0961 102 655',
    'Tải gói cài', 'Cài vào Chrome', 'Nhập mã', 'tự xóa sau 7 ngày', 'Chỉ gửi video bạn có quyền sử dụng', 'Bản dịch tự động có thể sai']) {
    assert.ok(t.includes(s), `thiếu: ${s}`);
  }
  assert.doesNotMatch(t, /\d[\d.]*\s?(đ|VND|vnđ|USD|tệ)\b/i, 'trang không được nêu giá');
});

test('sitemap có /viet-hoa-video/; menu chính + chân trang có mục "Việt hóa video"', () => {
  assert.ok(read('sitemap.xml').includes(`<loc>${SITE}${PATH}</loc>`));
  const html = readFileSync(file, 'utf8');
  const menu = html.match(/<nav id="site-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
  assert.match(menu, /<a href="\/viet-hoa-video\/"[^>]*aria-current="page"[^>]*>\s*Việt hóa video\s*<\/a>/);
  const footer = read('index.html').match(/<nav aria-label="Liên kết cuối trang"[\s\S]*?<\/nav>/)?.[0] ?? '';
  assert.match(footer, /href="\/viet-hoa-video\/"/);
});

test('trang chủ có khối giới thiệu dẫn tới /viet-hoa-video/ (data-track)', () => {
  const html = read('index.html');
  const teaser = html.match(/<section class="section video-teaser"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.ok(teaser, 'thiếu khối video-teaser');
  assert.match(teaser, /id="video-title"/);
  assert.match(teaser, /<a [^>]*href="\/viet-hoa-video\/"[^>]*data-track="video_page_click"[^>]*data-track-location="home_teaser"/);
  assert.ok(html.indexOf('id="sectors-title"') < html.indexOf('id="video-title"') && html.indexOf('id="video-title"') < html.indexOf('id="news-title"'),
    'khối Việt hóa video nằm giữa Lĩnh vực hoạt động và Tin tức');
});

test('trang Lĩnh vực hoạt động: thẻ Công nghệ – Phần mềm – AI dẫn tới /viet-hoa-video/', () => {
  const html = read('linh-vuc-hoat-dong/index.html');
  const card = html.match(/<article class="card" id="technology"[\s\S]*?<\/article>/)?.[0] ?? '';
  assert.ok(card, 'thiếu thẻ technology');
  assert.match(card, /<a class="text-link" href="\/viet-hoa-video\/"[^>]*>Việt hóa video sản phẩm →<\/a>/);
});
