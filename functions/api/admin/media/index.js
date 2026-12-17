// 관리자: 이미지 올리기와 목록 (브라우저에서 줄인 WebP/JPEG를 받습니다)
import { json } from '../../../../server/lib.js';

const MAX = 1_500_000;
const TYPES = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' };

export async function onRequestGet({ env }) {
  const items = (await env.DB.prepare('SELECT id, name, mime, size, width, height, created_ts FROM media ORDER BY id DESC LIMIT 60').all()).results;
  items.forEach((m) => { m.url = `/media/${m.id}.${TYPES[m.mime] || 'img'}`; });
  return json({ items });
}

export async function onRequestPost({ request, env }) {
  const mime = (request.headers.get('content-type') || '').split(';')[0].trim();
  if (!TYPES[mime]) return json({ error: 'type', message: 'JPG, PNG, WebP, GIF 이미지만 올릴 수 있습니다.' }, 400);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength) return json({ error: 'empty', message: '빈 파일입니다.' }, 400);
  if (buf.byteLength > MAX) return json({ error: 'size', message: '이미지가 너무 큽니다(최대 1.5MB). 더 작은 이미지를 올려 주세요.' }, 413);
  const name = decodeURIComponent(request.headers.get('x-name') || 'image').slice(0, 120);
  const w = parseInt(request.headers.get('x-width'), 10) || null;
  const h = parseInt(request.headers.get('x-height'), 10) || null;
  const row = await env.DB.prepare('INSERT INTO media (name, mime, size, width, height, data, created_ts) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id')
    .bind(name, mime, buf.byteLength, w, h, buf, Date.now()).first();
  return json({ ok: true, id: row.id, url: `/media/${row.id}.${TYPES[mime]}` });
}
