// VIPG-WEB-044 · Bảng giá chính ngạch (owner 14/12/2026): đúng số theo ảnh owner, hiện trên /logistics/bang-gia/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chinhNgach } = await import(pathToFileURL(join(root, 'src/data/vi/chinh-ngach.ts')).href);
const html = readFileSync(join(root, 'dist/logistics/bang-gia/index.html'), 'utf8');
const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('cước chính ngạch: 4 bậc giá owner + dòng dưới 100 kg theo bảng giá hiện hành', () => {
  assert.deepEqual(chinhNgach.freight.map((f) => f.price), [null, 6000, 5000, 4000, 3000]);
  assert.match(chinhNgach.freight[0].label, /Dưới 100 kg/);
});

test('trang bảng giá hiện đủ khoản chính ngạch, đúng số', () => {
  assert.match(html, /id="chinh-ngach"/);
  for (const s of ['Chi phí khi đi hàng chính ngạch Trung – Việt', 'Thuế VAT', '8–10%', 'C/O Form E', 'Phí dịch vụ', '2%', '1,5%', 'trên 100 triệu', 'trên 500 triệu',
    'Phí tờ khai', '200.000đ', '150.000đ', 'trên 50 dòng hàng', 'Từ 100 đến dưới 1.000 kg', '6.000', '5.000', '4.000', '3.000', 'Từ 5.000 kg trở lên',
    'Tính theo bảng giá vận chuyển hiện hành', 'mã HS', 'Áp dụng từ: 14/12/2026']) {
    assert.ok(text.includes(s), `thiếu "${s}"`);
  }
  assert.match(html, /Thường từ <strong[^>]*>8–10%<\/strong>, tùy theo loại mặt hàng\./);
  assert.match(html, /href="#bang-gia"[^>]*>Tính theo bảng giá vận chuyển hiện hành/);
});
