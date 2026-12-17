// 관리자: 글 목록, 새 글 만들기
import { json } from '../../../../server/lib.js';
import { cleanPost, freeSlug, isLive, postPath, LIST_COLS } from '../../../../server/posts.js';
import { pingIndexNow } from '../../../../server/journal.js';

export async function onRequestGet({ env }) {
  const items = (await env.DB.prepare(`SELECT ${LIST_COLS}, length(body) chars FROM posts ORDER BY COALESCE(published_ts, updated_ts) DESC`).all()).results;
  const views = (await env.DB.prepare(`SELECT path, COUNT(*) pv, COUNT(DISTINCT vid) uv FROM events WHERE type = 'pageview' AND path LIKE '%/journal/%/' GROUP BY path`).all()).results;
  const vmap = {};
  views.forEach((v) => { vmap[v.path] = v; });
  items.forEach((p) => {
    const v = vmap[decodeURIComponent(postPath(p))] || {};
    p.pv = v.pv || 0; p.uv = v.uv || 0; p.path = postPath(p); p.live = isLive(p);
  });
  return json({ items, now: Date.now() });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const b = await request.json().catch(() => ({}));
  const r = cleanPost(b, null);
  if (r.error) return json(r, 400);
  const p = r.post;
  p.slug = await freeSlug(env.DB, p.lang, p.slug, 0);
  const now = Date.now();
  const row = await env.DB.prepare(`INSERT INTO posts (slug, lang, title, summary, body, category, cover, status, pinned, published_ts, created_ts, updated_ts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`)
    .bind(p.slug, p.lang, p.title, p.summary, p.body, p.category, p.cover, p.status, p.pinned, p.published_ts, now, now).first();
  const saved = { ...p, id: row.id, created_ts: now, updated_ts: now };
  if (isLive(saved)) context.waitUntil(pingIndexNow(request, [postPath(saved), (saved.lang === 'en' ? '/en' : '') + '/journal/']));
  return json({ ok: true, post: saved });
}
