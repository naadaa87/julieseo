// 관리자: 글 저장 규칙
import { CATS, slugify, validSlug, postPath } from '../assets/js/journal-core.js';

const COLS = 'id, slug, lang, title, summary, category, cover, status, pinned, published_ts, created_ts, updated_ts';
export const LIST_COLS = COLS;

function safeCover(u) {
  u = String(u || '').trim();
  if (!u) return '';
  return /^\/media\/\d+(\.\w+)?$/.test(u) || /^https:\/\/\S+$/i.test(u) ? u.slice(0, 500) : null;
}

// 입력값 확인. 문제가 있으면 { error } 를 돌려줍니다.
export function cleanPost(b, old) {
  const lang = b.lang === 'en' ? 'en' : 'ko';
  const title = String(b.title || '').trim().slice(0, 150);
  if (!title) return { error: 'title', message: '제목을 입력해 주세요.' };
  let slug = String(b.slug || '').trim().normalize('NFC');
  slug = slug ? slugify(slug) : slugify(title).slice(0, 50).replace(/-+$/, '');
  if (!slug) slug = 'post-' + Date.now().toString(36);
  if (!validSlug(slug)) return { error: 'slug', message: '주소는 영문 소문자, 숫자, 한글, 하이픈(-)만 쓸 수 있습니다.' };
  const category = CATS[b.category] ? b.category : '';
  const cover = safeCover(b.cover);
  if (cover === null) return { error: 'cover', message: '대표 이미지 주소가 올바르지 않습니다. 이미지를 다시 올려 주세요.' };
  const body = String(b.body || '').slice(0, 100000);
  const summary = String(b.summary || '').trim().replace(/\s+/g, ' ').slice(0, 300);
  const status = b.status === 'published' ? 'published' : 'draft';
  const pinned = b.pinned ? 1 : 0;
  const now = Date.now();
  let published_ts = old ? old.published_ts : null;
  if (b.published_at) {
    // 'YYYY-MM-DDTHH:mm' (한국 시간) → ms
    const m = String(b.published_at).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/);
    if (!m) return { error: 'date', message: '발행 일시 형식이 올바르지 않습니다.' };
    published_ts = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 9, +m[5]);
  }
  if (status === 'published' && !published_ts) published_ts = now;
  return { post: { lang, title, slug, category, cover, body, summary, status, pinned, published_ts } };
}

export async function slugTaken(db, lang, slug, id) {
  const row = await db.prepare('SELECT id FROM posts WHERE lang = ? AND slug = ? AND id != ?').bind(lang, slug, id || 0).first();
  return !!row;
}

// 같은 주소가 있으면 -2, -3 … 을 붙여 비어 있는 주소를 찾습니다
export async function freeSlug(db, lang, slug, id) {
  if (!(await slugTaken(db, lang, slug, id))) return slug;
  for (let i = 2; i < 100; i++) {
    const s = (slug.slice(0, 76) + '-' + i);
    if (!(await slugTaken(db, lang, s, id))) return s;
  }
  return slug + '-' + Date.now().toString(36);
}

export function isLive(p) {
  return p && p.status === 'published' && p.published_ts && p.published_ts <= Date.now();
}

export { postPath };
