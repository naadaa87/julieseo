// 관리자: 글 한 개 보기, 수정, 삭제
import { json } from '../../../../../server/lib.js';
import { cleanPost, freeSlug, slugTaken, isLive, postPath } from '../../../../../server/posts.js';
import { pingIndexNow } from '../../../../../server/journal.js';

const getPost = (env, id) => env.DB.prepare('SELECT * FROM posts WHERE id = ?').bind(id).first();

export async function onRequestGet({ env, params }) {
  const p = await getPost(env, parseInt(params.id, 10));
  if (!p) return json({ error: 'not_found', message: '글을 찾을 수 없습니다.' }, 404);
  return json({ post: { ...p, path: postPath(p), live: isLive(p) } });
}

export async function onRequestPut(context) {
  const { request, env, params } = context;
  const id = parseInt(params.id, 10);
  const old = await getPost(env, id);
  if (!old) return json({ error: 'not_found', message: '글을 찾을 수 없습니다.' }, 404);
  const b = await request.json().catch(() => ({}));
  const r = cleanPost(b, old);
  if (r.error) return json(r, 400);
  const p = r.post;
  if (await slugTaken(env.DB, p.lang, p.slug, id)) {
    if (b.slug) return json({ error: 'slug_taken', message: '같은 주소를 쓰는 글이 이미 있습니다. 주소를 바꿔 주세요.', suggest: await freeSlug(env.DB, p.lang, p.slug, id) }, 409);
    p.slug = await freeSlug(env.DB, p.lang, p.slug, id);
  }
  const now = Date.now();
  await env.DB.prepare(`UPDATE posts SET slug = ?, lang = ?, title = ?, summary = ?, body = ?, category = ?, cover = ?, status = ?, pinned = ?, published_ts = ?, updated_ts = ? WHERE id = ?`)
    .bind(p.slug, p.lang, p.title, p.summary, p.body, p.category, p.cover, p.status, p.pinned, p.published_ts, now, id).run();
  const saved = { ...old, ...p, id, updated_ts: now };
  const urls = [];
  if (isLive(saved)) urls.push(postPath(saved));
  if (isLive(old) && postPath(old) !== postPath(saved)) urls.push(postPath(old));
  if (urls.length) context.waitUntil(pingIndexNow(request, [...urls, (saved.lang === 'en' ? '/en' : '') + '/journal/']));
  return json({ ok: true, post: { ...saved, path: postPath(saved), live: isLive(saved) } });
}

export async function onRequestDelete(context) {
  const { request, env, params } = context;
  const id = parseInt(params.id, 10);
  const old = await getPost(env, id);
  await env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(id).run();
  if (isLive(old)) context.waitUntil(pingIndexNow(request, [postPath(old)]));
  return json({ ok: true });
}
